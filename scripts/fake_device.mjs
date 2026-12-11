// Smoke test against a local `just dev`: pretend to be the boiler switch and the H&T sensor,
// and check the whole flow, from websocket to thermostat to dashboard API. Nothing real is touched.
//
//   node scripts/fake_device.mjs [http://127.0.0.1:8787]
//
// It needs the DASHBOARD_PASSWORD and DEVICE_TOKEN that the local Worker is running with (.env).
import assert from "node:assert/strict";
process.loadEnvFile(".env");
const site = process.argv[2] ?? "http://127.0.0.1:8787";
const { DASHBOARD_PASSWORD, DEVICE_TOKEN } = process.env;
if (!DASHBOARD_PASSWORD || !DEVICE_TOKEN) throw new Error("DASHBOARD_PASSWORD and DEVICE_TOKEN must be set in .env");
if (!/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(site)) throw new Error("this smoke test writes fake devices, so it only runs against a local Worker");

const SWITCH = "shelly1pmminig3-fake00000001";
const SENSOR = "shellyhtg3-fake00000002";
const PLUG = "shellypluspluguk-fake00000003";
const headers = { authorization: `Basic ${btoa(`me:${DASHBOARD_PASSWORD}`)}`, "content-type": "application/json" };
const api = async (path, body) => {
  const response = await fetch(site + path, { headers, method: body ? "POST" : "GET", body: body && JSON.stringify(body) });
  assert.equal(response.status, 200, `${path}: ${await response.clone().text()}`);
  return response.json();
};
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** A device's outbound websocket. It answers RPC calls the way a Shelly would and remembers them. */
async function device(id, status) {
  const ws = new WebSocket(`${site.replace("http", "ws")}/device/${DEVICE_TOKEN}`);
  const calls = [];
  await new Promise((resolve, reject) => ((ws.onopen = resolve), (ws.onerror = () => reject(new Error(`${id} could not connect`)))));
  const notify = (method, params) => ws.send(JSON.stringify({ src: id, dst: "ws", method, params: { ts: Date.now() / 1000, ...params } }));
  ws.onmessage = ({ data }) => {
    const call = JSON.parse(data);
    calls.push(call);
    if (call.method === "Shelly.GetDeviceInfo") ws.send(JSON.stringify({ id: call.id, src: id, dst: call.src, result: { id, app: id.split("-")[0], model: "FAKE", ver: "0.0.0" } }));
    if (call.method === "Switch.Set") {
      ws.send(JSON.stringify({ id: call.id, src: id, dst: call.src, result: { was_on: false } }));
      notify("NotifyStatus", { "switch:0": { id: 0, output: call.params.on, source: "WS_in" } });
    }
  };
  notify("NotifyFullStatus", status);
  return { ws, calls, notify };
}

const boiler = await device(SWITCH, { "switch:0": { id: 0, output: false, source: "init", apower: 0, voltage: 240, aenergy: { total: 100 }, temperature: { tC: 40 } }, wifi: { rssi: -55, sta_ip: "192.0.2.1" } });
const sensor = await device(SENSOR, { "temperature:0": { id: 0, tC: 19 }, "humidity:0": { id: 0, rh: 50 }, "devicepower:0": { id: 0, battery: { V: 6, percent: 90 } } });
await pause(500);

let home = await api("/api/home");
assert.deepEqual(home.devices.filter((d) => [SWITCH, SENSOR].includes(d.id)).map((d) => [d.id, d.connected, d.info?.model]).sort(), [[SWITCH, true, "FAKE"], [SENSOR, true, "FAKE"]].sort());
console.log("ok: both devices connected, identified and listed");

await api("/api/heating", { sensor: SENSOR, switch: SWITCH, min_temp: 18, max_temp: 21, active_from: "00:00", active_to: "23:59", hold_minutes: 15, stale_minutes: 180 });
sensor.notify("NotifyStatus", { "temperature:0": { id: 0, tC: 17 } });
await pause(500);
assert.deepEqual(boiler.calls.at(-1).params, { id: 0, on: true, toggle_after: 900 });
console.log("ok: a cold reading turned the boiler on, with its auto-off timer");

sensor.notify("NotifyStatus", { "temperature:0": { id: 0, tC: 21.5 } });
await pause(500);
assert.deepEqual(boiler.calls.at(-1).params, { id: 0, on: false });
home = await api("/api/home");
assert.equal(home.heating.state.why, "warm");
console.log("ok: a warm reading turned it off again");

const page = await api(`/api/device?id=${SWITCH}&hours=24`);
assert.ok(page.events.some((e) => e.kind === "heating") && page.events.some((e) => e.kind === "switch"));
console.log("ok: the switch's page has its history and log");

const plug = await device(PLUG, { pluguk_ui: {}, "switch:0": { id: 0, output: true, source: "init", apower: 0, voltage: 240, aenergy: { total: 100 }, temperature: { tC: 25 } } });
const last = (method) => plug.calls.findLast((call) => call.method === method).params;
const offColour = () => last("PLUGUK_UI.SetConfig").config.leds.colors["switch:0"].off.rgb;
await pause(500);
const { at } = await api("/api/switch/delay", { device: PLUG, delay: true });
await pause(500);
assert.deepEqual(last("Switch.Set"), { id: 0, on: false });
assert.deepEqual(offColour(), [0, 0, 100]);
assert.equal((await api("/api/home")).starts[PLUG], at);
await api("/api/switch", { device: PLUG, on: true });
await pause(500);
assert.deepEqual(last("Switch.Set"), { id: 0, on: true });
assert.deepEqual(offColour(), [100, 0, 0]);
assert.equal((await api("/api/home")).starts[PLUG], undefined);
console.log(`ok: a plug was turned off to start at ${at} with its light blue, and turning it on by hand cancelled that`);
plug.ws.close();

sensor.ws.close();
await pause(500);
home = await api("/api/home");
assert.equal(home.devices.find((d) => d.id === SENSOR).connected, false);
console.log("ok: the sensor going back to sleep shows as disconnected");
boiler.ws.close();
