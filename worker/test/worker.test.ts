import { afterEach, describe, expect, it, vi } from "vitest";
import worker, { HomeHub, type Env } from "../index";
import { loadHeatingState } from "../store";
import { NOW, SENSOR, sensorStatus, SWITCH, switchStatus, testDb, weatherReply } from "./db";

const SITE = "https://home.example";

/** A device's websocket as the Durable Object sees it. */
function fakeSocket() {
  let attachment: unknown = null;
  const sent: { method: string; params: unknown }[] = [];
  return { sent, send: (text: string) => void sent.push(JSON.parse(text)), serializeAttachment: (value: unknown) => void (attachment = value), deserializeAttachment: () => attachment };
}
type FakeSocket = ReturnType<typeof fakeSocket>;

/** A Worker environment whose HUB binding reaches a real HomeHub over fake sockets. */
function rig(overrides: Partial<Env> = {}) {
  const sockets: FakeSocket[] = [];
  const DB = testDb();
  const hub = new HomeHub({ getWebSockets: () => sockets } as unknown as DurableObjectState, { DB });
  const HUB = { idFromName: (name: string) => name, get: () => ({ fetch: (input: string | Request, init?: RequestInit) => hub.fetch(new Request(input, init)) }) } as unknown as DurableObjectNamespace;
  const ASSETS = { fetch: async () => new Response("static page") } as unknown as Fetcher;
  const env: Env = { DB, ASSETS, HUB, DASHBOARD_PASSWORD: "pw", DEVICE_TOKEN: "device-token", ...overrides };
  /** Connect a device and deliver the status it sends on connecting. */
  const connect = async (status: string) => {
    const socket = fakeSocket();
    sockets.push(socket);
    await hub.webSocketMessage(socket as unknown as WebSocket, status);
    return socket;
  };
  return { env, hub, sockets, connect };
}

const signedIn = { authorization: `Basic ${btoa("me:pw")}` };
const call = (env: Env, path: string, init: RequestInit = {}) => worker.fetch(new Request(SITE + path, init), env);
const get = (env: Env, path: string) => call(env, path, { headers: signedIn });
const post = (env: Env, path: string, body: unknown) => call(env, path, { method: "POST", headers: signedIn, body: JSON.stringify(body) });
const settings = { sensor: SENSOR, switch: SWITCH, min_temp: 18, max_temp: 21.5, active_from: "00:00", active_to: "23:59", hold_minutes: 15, stale_minutes: 180 };
const setSwitch = (socket: FakeSocket) => socket.sent.filter((m) => m.method === "Switch.Set").map((m) => m.params);

/** Both devices connected, at 19°, and chosen for the heating. */
async function heatingRig() {
  const r = rig();
  const boiler = await r.connect(switchStatus(false));
  await r.connect(sensorStatus(19));
  await post(r.env, "/api/heating", settings);
  return { ...r, boiler };
}

describe("sign-in", () => {
  it("sends a visitor without a session to the login page", async () => {
    const response = await call(rig().env, "/device?id=x");
    expect([response.status, response.headers.get("location")]).toEqual([303, "/login?next=%2Fdevice%3Fid%3Dx"]);
  });
  it("refuses API calls without a session", async () => {
    expect((await call(rig().env, "/api/home")).status).toBe(401);
  });
  it("serves the icons and web app manifest without a session, as a phone asks for them without one", async () => {
    for (const path of ["/icon.svg", "/icon-192.png", "/icon-512.png", "/apple-touch-icon.png", "/manifest.webmanifest"]) {
      expect(await (await call(rig().env, path)).text()).toBe("static page");
    }
  });
  it("serves pages once signed in", async () => {
    expect(await (await get(rig().env, "/")).text()).toBe("static page");
  });
  it("answers 404 for an API path that does not exist", async () => {
    expect((await get(rig().env, "/api/nothing")).status).toBe(404);
  });
  it("fails loudly when a secret is missing", async () => {
    await expect(call(rig({ DEVICE_TOKEN: "" }).env, "/")).rejects.toThrow("The Worker secret DEVICE_TOKEN is not set");
  });
});

describe("the device websocket address", () => {
  const upgrade = { headers: { upgrade: "websocket" } };
  it("needs the device token", async () => {
    expect((await call(rig().env, "/device/wrong", upgrade)).status).toBe(401);
  });
  it("only accepts websockets", async () => {
    expect((await call(rig().env, "/device/device-token")).status).toBe(426);
  });
  it("hands a device with the token to the hub", async () => {
    const { env } = rig();
    env.HUB = { idFromName: () => "id", get: () => ({ fetch: async () => new Response("to the hub") }) } as unknown as DurableObjectNamespace;
    expect(await (await call(env, "/device/device-token", upgrade)).text()).toBe("to the hub");
  });
});

describe("the hub's sockets", () => {
  it("refuses binary frames", async () => {
    const { hub } = rig();
    await expect(hub.webSocketMessage(fakeSocket() as unknown as WebSocket, new ArrayBuffer(1))).rejects.toThrow("binary frame");
  });
  it("marks a device disconnected when its only socket closes or errors", async () => {
    const { env, hub, connect } = rig();
    const socket = await connect(sensorStatus(19));
    await hub.webSocketError(socket as unknown as WebSocket);
    expect((await (await get(env, "/api/home")).json()) as object).toMatchObject({ devices: [{ id: SENSOR, connected: false }] });
  });
  it("keeps a device connected if it reconnected before its old socket closed", async () => {
    const { env, hub, connect } = rig();
    const old = await connect(sensorStatus(19));
    await connect(sensorStatus(19));
    await hub.webSocketClose(old as unknown as WebSocket);
    expect((await (await get(env, "/api/home")).json()) as object).toMatchObject({ devices: [{ connected: true }] });
  });
  it("ignores the closing of a socket that never said who it was", async () => {
    const { env, hub } = rig();
    await hub.webSocketClose(fakeSocket() as unknown as WebSocket);
    expect((await (await get(env, "/api/home")).json()) as object).toMatchObject({ devices: [] });
  });
});

describe("the home page", () => {
  it("lists each device with its latest values", async () => {
    const { env, connect } = rig();
    await connect(sensorStatus(19.7));
    const home = (await (await get(env, "/api/home")).json()) as { devices: object[]; heating: object };
    expect(home.devices).toMatchObject([{ id: SENSOR, name: null, connected: true, metrics: { temperature: 19.7, humidity: 52.5, battery: 87 } }]);
    expect(home.heating).toMatchObject({ settings: { sensor: null, mode: "auto" }, state: null, temperature: null, chart: { temperature: [], output: [] } });
  });
  it("shows the heating's last day once its devices are chosen", async () => {
    const { env } = await heatingRig();
    const { heating } = (await (await get(env, "/api/home")).json()) as { heating: { temperature: { value: number }; chart: { temperature: unknown[]; output: unknown[] }; state: object } };
    expect(heating.temperature.value).toBe(19);
    expect([heating.chart.temperature.length, heating.chart.output.length]).toEqual([1, 1]);
    expect(heating.state).toMatchObject({ on: false, why: "between" });
  });
});

describe("heating controls", () => {
  it("run the thermostat as soon as settings are saved", async () => {
    const { env, boiler } = await heatingRig();
    const heating = (await (await post(env, "/api/heating", { ...settings, min_temp: 19.5 })).json()) as object;
    expect(heating).toMatchObject({ settings: { min_temp: 19.5 }, state: { on: true, why: "cold" } });
    expect(setSwitch(boiler)).toEqual([{ id: 0, on: true, toggle_after: 900 }]);
  });
  it("boost, and stop boosting", async () => {
    const { env, boiler } = await heatingRig();
    expect((await (await post(env, "/api/heating/boost", { minutes: 30 })).json()) as object).toMatchObject({ state: { on: true, why: "boost" } });
    expect((await (await post(env, "/api/heating/boost", { minutes: 0 })).json()) as object).toMatchObject({ settings: { boost_until: null }, state: { on: false } });
    expect(setSwitch(boiler)).toHaveLength(1); // the boiler never reported turning on, so there was nothing to turn off
  });
  it("pause, which ends a boost, and end the pause", async () => {
    const { env } = await heatingRig();
    await post(env, "/api/heating/boost", { minutes: 30 });
    expect((await (await post(env, "/api/heating/pause", { minutes: 60 })).json()) as object).toMatchObject({ settings: { boost_until: null }, state: { on: false, why: "pause" } });
    expect((await (await post(env, "/api/heating/pause", { minutes: 0 })).json()) as object).toMatchObject({ settings: { pause_until: null }, state: { why: "between" } });
  });
  it("boost, which ends a pause", async () => {
    const { env } = await heatingRig();
    await post(env, "/api/heating/pause", { minutes: 60 });
    expect((await (await post(env, "/api/heating/boost", { minutes: 30 })).json()) as object).toMatchObject({ settings: { pause_until: null }, state: { on: true, why: "boost" } });
  });
  it("turn the heating off, which also ends a pause and refuses another", async () => {
    const { env } = await heatingRig();
    await post(env, "/api/heating/pause", { minutes: 60 });
    expect((await (await post(env, "/api/heating/mode", { mode: "off" })).json()) as object).toMatchObject({ settings: { pause_until: null }, state: { why: "off" } });
    expect((await post(env, "/api/heating/pause", { minutes: 60 })).status).toBe(400);
    expect((await post(env, "/api/heating/pause", { minutes: 999 })).status).toBe(400);
  });
  it("keep a pause when the settings are saved", async () => {
    const { env } = await heatingRig();
    await post(env, "/api/heating/pause", { minutes: 60 });
    expect((await (await post(env, "/api/heating", settings)).json()) as object).toMatchObject({ state: { why: "pause" } });
  });
  it("turn the heating off, which also ends a boost", async () => {
    const { env } = await heatingRig();
    await post(env, "/api/heating/boost", { minutes: 30 });
    expect((await (await post(env, "/api/heating/mode", { mode: "off" })).json()) as object).toMatchObject({ settings: { mode: "off", boost_until: null }, state: { on: false, why: "off" } });
    expect((await post(env, "/api/heating/boost", { minutes: 30 })).status).toBe(400);
  });
  it.each([
    ["an unknown sensor", { sensor: "nope" }, "sensor must be a device that has connected, or null"],
    ["a minimum above the maximum", { min_temp: 22 }, "the minimum temperature must be below the maximum"],
    ["temperatures out of range", { max_temp: 40 }, "temperatures must be between 5 and 30"],
    ["a malformed time", { active_from: "7am" }, "times must be HH:MM"],
    ["hours that end before they start", { active_from: "23:59", active_to: "07:00" }, "the start time must be before the end time"],
    ["a hold shorter than two checks", { hold_minutes: 5 }, "hold_minutes must be 10 to 120"],
    ["a stale limit that is too short", { stale_minutes: 5 }, "stale_minutes must be 30 to 1440"],
  ])("refuse %s", async (_, change, message) => {
    const { env } = await heatingRig();
    const response = await post(env, "/api/heating", { ...settings, ...change });
    expect([response.status, await response.json()]).toEqual([400, { error: message }]);
  });
  it("refuse a body that is not settings, a bad mode and a bad boost", async () => {
    const { env } = await heatingRig();
    expect((await post(env, "/api/heating", null)).status).toBe(400);
    expect((await call(env, "/api/heating", { method: "POST", headers: signedIn, body: "{" })).status).toBe(400);
    expect((await post(env, "/api/heating/mode", { mode: "holiday" })).status).toBe(400);
    expect((await post(env, "/api/heating/boost", { minutes: 999 })).status).toBe(400);
  });
});

describe("the cron", () => {
  it("runs the thermostat", async () => {
    const { env } = await heatingRig();
    await env.DB.prepare("DELETE FROM settings WHERE key = 'heating_state'").run();
    await worker.scheduled({} as ScheduledController, env);
    expect(await loadHeatingState(env.DB)).toMatchObject({ why: "between" });
  });
  it("fails loudly when a secret is missing", async () => {
    await expect(worker.scheduled({} as ScheduledController, rig({ DASHBOARD_PASSWORD: "" }).env)).rejects.toThrow("DASHBOARD_PASSWORD");
  });
});

describe("the outdoor temperature", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });
  const stubWeather = (temps: number[]) => vi.stubGlobal("fetch", vi.fn(async () => weatherReply(new Date(), temps)));
  type Home = { location: unknown; heating: { outdoor: unknown; chart: { outdoor: unknown[] } } };
  const home = async (env: Env) => (await (await get(env, "/api/home")).json()) as Home;

  it("is on the home page from the moment a location is saved", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: NOW });
    stubWeather([2, 3.5]);
    const { env } = rig();
    expect(await (await post(env, "/api/location", { lat: 51.5074, lon: -0.1278 })).json()).toEqual({ lat: 51.5, lon: -0.1 });
    const { location, heating } = await home(env);
    expect(location).toEqual({ lat: 51.5, lon: -0.1 });
    expect(heating.outdoor).toEqual({ at: "2026-12-03T10:00:00Z", value: 3.5 });
    expect(heating.chart.outdoor).toEqual([["2026-12-03T09:00:00Z", 2], ["2026-12-03T10:00:00Z", 3.5]]);
  });
  it("is brought up to date by the cron", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: NOW });
    stubWeather([2]);
    const { env } = rig();
    await post(env, "/api/location", { lat: 51.5, lon: -0.1 });
    vi.setSystemTime(new Date("2026-12-03T11:00:30Z"));
    stubWeather([2, 4]);
    await worker.scheduled({} as ScheduledController, env);
    expect((await home(env)).heating.outdoor).toEqual({ at: "2026-12-03T11:00:00Z", value: 4 });
  });
  it("is absent while there is no location", async () => {
    const { location, heating } = await home(rig().env);
    expect([location, heating.outdoor, heating.chart.outdoor]).toEqual([null, null, []]);
  });
  it("refuses a location that is not on the globe", async () => {
    expect((await post(rig().env, "/api/location", { lat: 200, lon: 0 })).status).toBe(400);
  });
});

describe("a device page", () => {
  it("has the device's history and log", async () => {
    const { env, connect } = rig();
    await connect(sensorStatus(19.7));
    const page = (await (await get(env, `/api/device?id=${SENSOR}&hours=24`)).json()) as { series: Record<string, unknown[]>; events: object[]; hourly: boolean };
    expect(Object.keys(page.series)).toEqual(["battery", "battery_voltage", "humidity", "rssi", "temperature"]);
    expect(page.series.temperature).toHaveLength(1);
    expect(page.events).toMatchObject([{ kind: "connection", summary: "Connected" }]);
    expect(page.hourly).toBe(false);
  });
  it("averages by the hour over longer ranges, but keeps on/off changes whole", async () => {
    const { env, connect } = rig();
    await connect(switchStatus(true));
    await env.DB.prepare("INSERT INTO readings (device, metric, at, value) VALUES (?, 'power', ?, 5), (?, 'power', ?, 7), (?, 'output', '2020-01-01T00:00:00Z', 0)").bind(SWITCH, "2100-01-01T00:01:00Z", SWITCH, "2100-01-01T00:02:00Z", SWITCH).run();
    const page = (await (await get(env, `/api/device?id=${SWITCH}&hours=168`)).json()) as { series: Record<string, [string, number][]>; hourly: boolean };
    expect(page.hourly).toBe(true);
    expect(page.series.power.at(-1)).toEqual(["2100-01-01T00:00:00Z", 6]);
    expect(page.series.output).toHaveLength(2);
  });
  it("refuses an unknown device or range", async () => {
    const { env, connect } = rig();
    await connect(sensorStatus(19.7));
    expect((await get(env, "/api/device?id=nope&hours=24")).status).toBe(400);
    expect((await get(env, "/api/device?hours=24")).status).toBe(400);
    expect((await get(env, `/api/device?id=${SENSOR}&hours=5`)).status).toBe(400);
  });
  it("renames a device, and clears the name when given none", async () => {
    const { env, connect } = rig();
    await connect(sensorStatus(19.7));
    expect((await (await post(env, "/api/device", { id: SENSOR, name: " Living room " })).json()) as object).toMatchObject({ name: "Living room" });
    expect((await (await post(env, "/api/device", { id: SENSOR, name: "" })).json()) as object).toMatchObject({ name: null });
    expect((await post(env, "/api/device", { id: "nope", name: "x" })).status).toBe(400);
    expect((await post(env, "/api/device", { id: SENSOR, name: 5 })).status).toBe(400);
    expect((await post(env, "/api/device", null)).status).toBe(400);
  });
});

describe("switching by hand", () => {
  it("sends the command to a connected switch", async () => {
    const { env, connect } = rig();
    const plug = await connect(switchStatus(false));
    expect((await post(env, "/api/switch", { device: SWITCH, on: true })).status).toBe(200);
    expect(setSwitch(plug)).toEqual([{ id: 0, on: true }]);
  });
  it("says when the switch is not connected", async () => {
    const { env, sockets, connect } = rig();
    await connect(switchStatus(false));
    sockets.length = 0;
    expect((await post(env, "/api/switch", { device: SWITCH, on: true })).status).toBe(503);
  });
  it("leaves the boiler's switch to the thermostat", async () => {
    const { env } = await heatingRig();
    const response = await post(env, "/api/switch", { device: SWITCH, on: true });
    expect([response.status, await response.json()]).toEqual([400, { error: "The thermostat controls this switch; use the heating controls" }]);
  });
  it("refuses an unknown device or a state that is not on or off", async () => {
    const { env, connect } = rig();
    await connect(switchStatus(false));
    expect((await post(env, "/api/switch", { device: "nope", on: true })).status).toBe(400);
    expect((await post(env, "/api/switch", { device: SWITCH, on: "yes" })).status).toBe(400);
  });
});

describe("starting at midnight", () => {
  const starts = async (env: Env) => ((await (await get(env, "/api/home")).json()) as { starts: object }).starts;
  afterEach(() => void vi.useRealTimers());

  it("turns the plug off now and remembers to start it", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: NOW });
    const { env, connect } = rig();
    const plug = await connect(switchStatus(true));
    expect(await (await post(env, "/api/switch/delay", { device: SWITCH, delay: true })).json()).toEqual({ at: "2026-12-04T00:00:00Z" });
    expect(setSwitch(plug)).toEqual([{ id: 0, on: false }]);
    expect(await starts(env)).toEqual({ [SWITCH]: "2026-12-04T00:00:00Z" });
  });
  it("is carried out by the cron", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: NOW });
    const { env, connect } = rig();
    const plug = await connect(switchStatus(false));
    await post(env, "/api/switch/delay", { device: SWITCH, delay: true });
    vi.setSystemTime(new Date("2026-12-04T00:00:20Z"));
    await worker.scheduled({} as ScheduledController, env);
    expect(setSwitch(plug).at(-1)).toEqual({ id: 0, on: true });
    expect(await starts(env)).toEqual({});
  });
  it("can be cancelled, even while the plug is not connected", async () => {
    const { env, sockets, connect } = rig();
    await connect(switchStatus(false));
    await post(env, "/api/switch/delay", { device: SWITCH, delay: true });
    sockets.length = 0;
    expect(await (await post(env, "/api/switch/delay", { device: SWITCH, delay: false })).json()).toEqual({ at: null });
    expect(await starts(env)).toEqual({});
  });
  it("is cancelled by switching the plug by hand", async () => {
    const { env, connect } = rig();
    await connect(switchStatus(false));
    await post(env, "/api/switch/delay", { device: SWITCH, delay: true });
    await post(env, "/api/switch", { device: SWITCH, on: false });
    expect(await starts(env)).toEqual({});
  });
  it("is not set if the plug cannot be turned off first", async () => {
    const { env, sockets, connect } = rig();
    await connect(switchStatus(true));
    sockets.length = 0;
    expect((await post(env, "/api/switch/delay", { device: SWITCH, delay: true })).status).toBe(503);
    expect(await starts(env)).toEqual({});
  });
  it("is refused for the boiler's switch, an unknown device, or without saying which way", async () => {
    const { env } = await heatingRig();
    expect((await post(env, "/api/switch/delay", { device: SWITCH, delay: true })).status).toBe(400);
    expect((await post(env, "/api/switch/delay", { device: "nope", delay: true })).status).toBe(400);
    expect((await post(env, "/api/switch/delay", { device: SENSOR, delay: "yes" })).status).toBe(400);
  });
});

describe("an unexpected failure", () => {
  it("is not disguised as a bad request", async () => {
    const { env, connect } = rig();
    await connect(switchStatus(false));
    env.HUB = { idFromName: () => "id", get: () => ({ fetch: async () => Promise.reject(new Error("hub is down")) }) } as unknown as DurableObjectNamespace;
    await expect(post(env, "/api/switch", { device: SWITCH, on: true })).rejects.toThrow("hub is down");
  });
});

describe("history for other apps", () => {
  const query = `/api/readings?device=${SENSOR}&metric=temperature&from=2020-01-01T00:00:00Z`;
  it("is served to a signed-in browser", async () => {
    const { env, connect } = rig();
    await connect(sensorStatus(19.7));
    const body = (await (await get(env, query)).json()) as { readings: [string, number][] };
    expect(body.readings.map(([, value]) => value)).toEqual([19.7]);
  });
  it("is served to an app with the API token, which opens nothing else", async () => {
    const { env } = rig({ API_TOKEN: "app" });
    const asApp = { headers: { authorization: "Bearer app" } };
    expect((await call(env, `${query}&to=2020-01-02T00:00:00Z`, asApp)).status).toBe(200);
    expect((await call(env, "/api/home", asApp)).status).toBe(401);
  });
  it("is refused to a token when no API token is set", async () => {
    expect((await call(rig().env, query, { headers: { authorization: "Bearer app" } })).status).toBe(401);
  });
  it("needs a device, a metric and well-formed times", async () => {
    const { env } = rig();
    expect((await get(env, "/api/readings?device=x")).status).toBe(400);
    expect((await get(env, "/api/readings?device=x&metric=y&from=yesterday")).status).toBe(400);
  });
});

describe("a status from a device that never connected", () => {
  it("is refused", async () => {
    const { saveStatus } = await import("../store");
    await expect(saveStatus(testDb(), SENSOR, {}, NOW)).rejects.toThrow("has not connected");
  });
});
