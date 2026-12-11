import { beforeEach, describe, expect, it } from "vitest";
import { Hub, type Sock } from "../hub";
import { getDevice, latest, loadHeatingState, loadStarts, saveHeating, setMode } from "../store";
import { minutesLater, NOW, PLUG, plugStatus, SENSOR, sensorStatus, SWITCH, switchChange, switchStatus, testDb } from "./db";

type FakeSock = Sock & { sent: { id: number; method: string; params: unknown }[] };

let db: D1Database;
let socks: FakeSock[];
let hub: Hub;

function plug(): FakeSock {
  const sock: FakeSock = { device: null, sent: [], send: (text) => void sock.sent.push(JSON.parse(text)) };
  socks.push(sock);
  return sock;
}
const events = async (device: string) => (await db.prepare("SELECT kind, summary FROM events WHERE device = ? ORDER BY id").bind(device).all<{ kind: string; summary: string }>()).results.map((e) => `${e.kind}: ${e.summary}`);
const setSwitch = (sock: FakeSock) => sock.sent.filter((m) => m.method === "Switch.Set").map((m) => m.params);

/** Both devices connected and chosen for the heating, with the boiler off. */
async function heatingRig() {
  const boiler = plug();
  const sensor = plug();
  await hub.message(boiler, switchStatus(false), NOW);
  await hub.message(sensor, sensorStatus(19), NOW);
  await saveHeating(db, { sensor: SENSOR, switch: SWITCH, min_temp: 18, max_temp: 21.5, active_from: "07:00", active_to: "22:00", hold_minutes: 15, stale_minutes: 180 });
  return { boiler, sensor };
}

beforeEach(() => {
  db = testDb();
  socks = [];
  hub = new Hub(db, () => socks);
});

describe("a device connecting", () => {
  it("is added, marked connected, and asked what it is", async () => {
    const sock = plug();
    await hub.message(sock, sensorStatus(19.7), NOW);
    expect(await getDevice(db, SENSOR)).toMatchObject({ connected: true, first_seen: "2026-12-03T10:00:30Z", info: null });
    expect(sock.sent).toEqual([{ id: 1, src: "home", method: "Shelly.GetDeviceInfo", params: {} }]);
    expect(await events(SENSOR)).toEqual(["connection: Connected"]);
  });
  it("has its answer kept, and is not asked again", async () => {
    await hub.message(plug(), sensorStatus(19.7), NOW);
    await hub.message(socks[0], JSON.stringify({ id: 1, src: SENSOR, dst: "home", result: { model: "S3SN-0U12A", ver: "1.4.5" } }), NOW);
    expect((await getDevice(db, SENSOR))!.info).toEqual({ model: "S3SN-0U12A", ver: "1.4.5" });
    const again = plug();
    await hub.message(again, sensorStatus(19.8), minutesLater(10));
    expect(again.sent).toEqual([]);
  });
  it("is marked disconnected when its socket closes", async () => {
    await hub.message(plug(), sensorStatus(19.7), NOW);
    await hub.closed(SENSOR, minutesLater(1));
    expect((await getDevice(db, SENSOR))!.connected).toBe(false);
    expect(await events(SENSOR)).toEqual(["connection: Connected", "connection: Disconnected"]);
  });
  it("is refused if its frame does not say who it is", async () => {
    await expect(hub.message(plug(), '{"method":"NotifyStatus"}', NOW)).rejects.toThrow("frame without a src");
  });
});

describe("what a device reports", () => {
  it("is kept as readings, to the minute", async () => {
    await hub.message(plug(), sensorStatus(19.7), NOW);
    expect(await latest(db, SENSOR, "temperature")).toEqual({ value: 19.7, at: "2026-12-03T10:00:00Z" });
    expect(await latest(db, SENSOR, "battery")).toMatchObject({ value: 87 });
  });
  it("updates the device's status with each change", async () => {
    const sock = plug();
    await hub.message(sock, switchStatus(false), NOW);
    await hub.message(sock, switchChange(true, "button"), minutesLater(1));
    expect((await getDevice(db, SWITCH))!.status["switch:0"]).toMatchObject({ output: true, source: "button", apower: 3.2 });
    expect(await events(SWITCH)).toEqual(["connection: Connected", "switch: Turned on (button)"]);
  });
  it("logs its events", async () => {
    const event = { component: "sys", event: "sleep", ts: 3 };
    await hub.message(plug(), JSON.stringify({ src: SENSOR, method: "NotifyEvent", params: { ts: 3, events: [event] } }), NOW);
    expect(await events(SENSOR)).toEqual(["connection: Connected", "event: sys: sleep"]);
  });
  it("logs anything it does not understand", async () => {
    await hub.message(plug(), JSON.stringify({ src: SENSOR, method: "Surprise" }), NOW);
    expect(await events(SENSOR)).toContain("error: Sent something unexpected");
  });
});

describe("commands", () => {
  it("are not sent to a device that is not connected", () => {
    expect(hub.command(SWITCH, "Switch.Set", { id: 0, on: true })).toBe(false);
  });
  it("log the device's refusal", async () => {
    const sock = plug();
    await hub.message(sock, switchStatus(false), NOW);
    expect(hub.command(SWITCH, "Switch.Set", { id: 7, on: true })).toBe(true);
    await hub.message(sock, JSON.stringify({ id: 2, src: SWITCH, error: { code: -105, message: "Argument 'id', value 7 not found!" } }), NOW);
    expect(await events(SWITCH)).toContain("error: Switch.Set failed: Argument 'id', value 7 not found!");
  });
  it("log a refusal of a request made before the hub last slept", async () => {
    const sock = plug();
    await hub.message(sock, switchStatus(false), NOW);
    await hub.message(sock, JSON.stringify({ id: 99, src: SWITCH, error: { code: -1, message: "no" } }), NOW);
    expect(await events(SWITCH)).toContain("error: A request failed: no");
  });
  it("need no action on an ordinary answer", async () => {
    const sock = plug();
    await hub.message(sock, switchStatus(false), NOW);
    hub.command(SWITCH, "Switch.Set", { id: 0, on: true });
    await hub.message(sock, JSON.stringify({ id: 2, src: SWITCH, result: { was_on: false } }), NOW);
    expect(await events(SWITCH)).toEqual(["connection: Connected"]);
  });
});

describe("the thermostat", () => {
  it("does nothing until a sensor and a switch are chosen", async () => {
    const boiler = plug();
    await hub.message(boiler, switchStatus(true), NOW);
    expect(await hub.tick(NOW)).toBeNull();
    expect(setSwitch(boiler)).toEqual([]);
  });
  it("turns the boiler on, with a timer, when the sensor reports cold", async () => {
    const { boiler, sensor } = await heatingRig();
    await hub.message(sensor, sensorStatus(17.5), minutesLater(1));
    expect(setSwitch(boiler)).toEqual([{ id: 0, on: true, toggle_after: 900 }]);
    expect(await loadHeatingState(db)).toMatchObject({ on: true, why: "cold", since: "2026-12-03T10:01:30Z", problem: null });
  });
  it("renews the timer on every check while heating", async () => {
    const { boiler, sensor } = await heatingRig();
    await hub.message(sensor, sensorStatus(17.5), minutesLater(1));
    await hub.message(boiler, switchChange(true), minutesLater(1));
    await hub.tick(minutesLater(5));
    expect(setSwitch(boiler)).toHaveLength(2);
    expect(await loadHeatingState(db)).toMatchObject({ since: "2026-12-03T10:01:30Z", checked: "2026-12-03T10:05:30Z" });
  });
  it("turns the boiler off when it is warm enough, once", async () => {
    const { boiler, sensor } = await heatingRig();
    await hub.message(boiler, switchChange(true), NOW);
    await hub.message(sensor, sensorStatus(21.5), minutesLater(1));
    await hub.message(boiler, switchChange(false), minutesLater(1));
    await hub.tick(minutesLater(5));
    expect(setSwitch(boiler)).toEqual([{ id: 0, on: false }]);
  });
  it("turns off a boiler that has never said whether it is on", async () => {
    const boiler = plug();
    await hub.message(boiler, JSON.stringify({ src: SWITCH, method: "NotifyStatus", params: { wifi: { rssi: -50 } } }), NOW);
    await hub.message(plug(), sensorStatus(19), NOW);
    await saveHeating(db, { sensor: SENSOR, switch: SWITCH, min_temp: 18, max_temp: 21.5, active_from: "07:00", active_to: "22:00", hold_minutes: 15, stale_minutes: 180 });
    await hub.tick(NOW);
    expect(setSwitch(boiler)).toEqual([{ id: 0, on: false }]);
  });
  it("gives a switch its orders as soon as it reconnects", async () => {
    const { sensor } = await heatingRig();
    socks.shift();
    await hub.message(sensor, sensorStatus(17.5), minutesLater(1));
    const back = plug();
    await hub.message(back, switchStatus(false), minutesLater(2));
    expect(setSwitch(back)).toEqual([{ id: 0, on: true, toggle_after: 900 }]);
  });
  it("says so when the switch is not connected", async () => {
    const { sensor } = await heatingRig();
    socks.shift();
    await hub.message(sensor, sensorStatus(17.5), minutesLater(1));
    expect((await loadHeatingState(db))!.problem).toBe("The boiler switch is not connected, so it could not be told");
  });
  it("logs a decision when it changes, not every time it is checked", async () => {
    const { sensor } = await heatingRig();
    await hub.message(sensor, sensorStatus(17.5), minutesLater(1));
    await hub.tick(minutesLater(5));
    await setMode(db, "off");
    await hub.tick(minutesLater(6));
    expect((await events(SWITCH)).filter((e) => e.startsWith("heating"))).toEqual(["heating: Heating on: 17.5° is at or below 18°", "heating: Heating off: Heating is turned off"]);
  });
});

describe("a delayed start", () => {
  const MIDNIGHT = new Date("2026-12-04T00:00:20Z");
  const hoursAfterMidnight = (hours: number) => new Date(MIDNIGHT.getTime() + hours * 3_600_000);

  /** A connected plug that has been asked to start at midnight. */
  async function waitingPlug() {
    const sock = plug();
    await hub.message(sock, switchStatus(true), NOW);
    await hub.delay(SWITCH, NOW);
    return sock;
  }

  it("turns the plug off and is left alone until midnight", async () => {
    const sock = await waitingPlug();
    await hub.startDue(minutesLater(60));
    expect(setSwitch(sock)).toEqual([{ id: 0, on: false }]);
    expect(await loadStarts(db)).toEqual({ [SWITCH]: "2026-12-04T00:00:00Z" });
  });
  it("is not set for a plug that is not connected", async () => {
    await hub.message(plug(), switchStatus(true), NOW);
    socks.length = 0;
    expect(await hub.delay(SWITCH, NOW)).toBeNull();
    expect(await loadStarts(db)).toEqual({});
  });
  it("turns the plug on at midnight, once", async () => {
    const sock = await waitingPlug();
    await hub.startDue(MIDNIGHT);
    await hub.startDue(hoursAfterMidnight(1));
    expect(setSwitch(sock)).toEqual([{ id: 0, on: false }, { id: 0, on: true }]);
    expect((await events(SWITCH)).slice(1)).toEqual(["switch: Will turn on at midnight", "switch: Delayed start: turned on"]);
  });
  it("waits for a plug that is not connected at midnight", async () => {
    const sock = await waitingPlug();
    socks.length = 0;
    await hub.startDue(MIDNIGHT);
    socks.push(sock);
    await hub.startDue(hoursAfterMidnight(1));
    expect(setSwitch(sock).at(-1)).toEqual({ id: 0, on: true });
  });
  it("gives up on a plug that is still not connected four hours later", async () => {
    await waitingPlug();
    socks.length = 0;
    await hub.startDue(hoursAfterMidnight(4));
    expect(await loadStarts(db)).toEqual({});
    expect((await events(SWITCH)).at(-1)).toBe("error: Delayed start abandoned: not connected between midnight and 04:00");
  });
  it("is dropped when the plug reports being turned on some other way", async () => {
    const sock = await waitingPlug();
    await hub.message(sock, switchChange(false), NOW);
    await hub.message(sock, switchChange(true, "button"), minutesLater(1));
    expect(await loadStarts(db)).toEqual({});
    expect((await events(SWITCH)).at(-1)).toBe("switch: Delayed start cancelled: turned on before midnight");
  });
});

describe("a plug's light", () => {
  const RED = [100, 0, 0];
  const BLUE = [0, 0, 100];
  const offColours = (sock: FakeSock) => sock.sent.filter((m) => m.method === "PLUGUK_UI.SetConfig").map((m) => (m.params as { config: { leds: { colors: { "switch:0": { off: { rgb: number[] } } } } } }).config.leds.colors["switch:0"].off.rgb);

  /** A connected plug that has a coloured light. */
  async function litPlug(output = true, now = NOW) {
    const sock = plug();
    await hub.message(sock, plugStatus(output), now);
    return sock;
  }

  it("shows red for off when the plug connects with nothing waiting", async () => {
    expect(offColours(await litPlug())).toEqual([RED]);
  });
  it("shows blue for off while a delayed start is waiting", async () => {
    const sock = await litPlug();
    await hub.delay(PLUG, NOW);
    expect(offColours(sock)).toEqual([RED, BLUE]);
  });
  it("goes back to red once the start is carried out or cancelled", async () => {
    const sock = await litPlug();
    await hub.delay(PLUG, NOW);
    await hub.cancelStart(PLUG, "switch", "Delayed start cancelled", NOW);
    await hub.cancelStart(PLUG, "switch", "Delayed start cancelled", NOW);
    expect(offColours(sock)).toEqual([RED, BLUE, RED]);
  });
  it("is put right when a plug reconnects still waiting", async () => {
    await litPlug();
    await hub.delay(PLUG, NOW);
    socks.length = 0;
    expect(offColours(await litPlug(false, minutesLater(5)))).toEqual([BLUE]);
  });
});
