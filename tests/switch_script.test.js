// Runs the switch script template in a sandbox with a fake Shelly runtime.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";

const TEMPLATE = readFileSync(new URL("../switch_script.js", import.meta.url), "utf-8");

const PLACEHOLDERS = {
  __SHELLY_CLOUD_SERVER__: "https://cloud.example",
  __SHELLY_CLOUD_AUTH_KEY__: "secret",
  __SHELLY_SENSOR_ID__: "sensor1",
  __SHELLY_SWITCH_ID__: "0",
  __SHELLY_MIN_TEMP__: "18",
  __SHELLY_MAX_TEMP__: "21.5",
  __SHELLY_START_HOUR__: "7",
  __SHELLY_END_HOUR__: "22",
  __SHELLY_CHECK_INTERVAL__: "5",
};

function renderTemplate() {
  let source = TEMPLATE;
  for (const [placeholder, value] of Object.entries(PLACEHOLDERS)) {
    source = source.replace(placeholder, value);
  }
  return source;
}

// Start the script at the given hour with the boiler switch on or off
function startScript({ hour, switchOn }) {
  const device = { calls: [], timers: [], logs: [] };
  vm.runInNewContext(renderTemplate(), {
    print: (...args) => device.logs.push(args.join(" ")),
    Timer: { set: (ms, repeat, callback) => device.timers.push({ ms, repeat, callback }) },
    Shelly: {
      call: (method, params, callback) => device.calls.push({ method, params, callback }),
      getComponentStatus: () => ({ id: 0, output: switchOn }),
    },
    Date: class extends Date {
      getHours() {
        return hour;
      }
    },
  });
  return device;
}

function cloudBody(temperature) {
  return JSON.stringify({
    isok: true,
    data: { online: true, device_status: { "temperature:0": { id: 0, tC: temperature } } },
  });
}

// Deliver an HTTP.POST result to the script's pending cloud request
function respond(device, { body, code = 200, errorCode = 0, errorMessage = "" }) {
  const request = cloudRequests(device)[0];
  const result = errorCode === 0 ? { code, message: "OK", body } : undefined;
  request.callback(result, errorCode, errorMessage);
}

function switchCalls(device) {
  // Copy the params: objects made inside the sandbox have a different prototype
  return device.calls
    .filter((call) => call.method === "Switch.Set")
    .map((call) => JSON.parse(JSON.stringify(call.params)));
}

function cloudRequests(device) {
  return device.calls.filter((call) => call.method === "HTTP.POST");
}

function errorLogs(device) {
  return device.logs.filter((line) => line.startsWith("ERROR"));
}

test("request sensor status from the cloud on start", () => {
  const device = startScript({ hour: 12, switchOn: false });
  assert.equal(device.calls.length, 1);
  assert.equal(device.calls[0].method, "HTTP.POST");
  assert.equal(device.calls[0].params.url, "https://cloud.example/device/status");
  assert.equal(device.calls[0].params.body, "id=sensor1&auth_key=secret");
});

test("repeat the check every interval", () => {
  const device = startScript({ hour: 12, switchOn: false });
  assert.equal(device.timers.length, 1);
  assert.equal(device.timers[0].ms, 5 * 60 * 1000);
  assert.equal(device.timers[0].repeat, true);
});

test("turn boiler on at minimum temperature", () => {
  const device = startScript({ hour: 12, switchOn: false });
  respond(device, { body: cloudBody(18) });
  assert.deepEqual(switchCalls(device), [{ id: 0, on: true }]);
});

test("turn boiler off at maximum temperature", () => {
  const device = startScript({ hour: 12, switchOn: true });
  respond(device, { body: cloudBody(21.5) });
  assert.deepEqual(switchCalls(device), [{ id: 0, on: false }]);
});

test("leave boiler alone between thresholds", () => {
  const device = startScript({ hour: 12, switchOn: true });
  respond(device, { body: cloudBody(20) });
  assert.deepEqual(switchCalls(device), []);
  assert.deepEqual(errorLogs(device), []);
});

test("turn boiler off outside active hours without asking the cloud", () => {
  const device = startScript({ hour: 23, switchOn: true });
  assert.deepEqual(switchCalls(device), [{ id: 0, on: false }]);
  assert.equal(cloudRequests(device).length, 0);
});

test("do nothing outside active hours when boiler is already off", () => {
  const device = startScript({ hour: 3, switchOn: false });
  assert.equal(device.calls.length, 0);
});

test("log an error and keep running when the HTTP call fails", () => {
  const device = startScript({ hour: 12, switchOn: true });
  respond(device, { errorCode: -114, errorMessage: "Unavailable" });
  assert.deepEqual(switchCalls(device), []);
  assert.match(errorLogs(device)[0], /-114.*Unavailable/);
});

test("log an error when the cloud returns a non-200 status", () => {
  const device = startScript({ hour: 12, switchOn: false });
  respond(device, { code: 401, body: "Unauthorized" });
  assert.deepEqual(switchCalls(device), []);
  assert.match(errorLogs(device)[0], /401/);
});

test("log an error when the cloud response is not JSON", () => {
  const device = startScript({ hour: 12, switchOn: false });
  respond(device, { body: "<html>" });
  assert.deepEqual(switchCalls(device), []);
  assert.equal(errorLogs(device).length, 1);
});

test("log an error when the cloud reports failure", () => {
  const device = startScript({ hour: 12, switchOn: false });
  respond(device, { body: JSON.stringify({ isok: false, errors: { device_not_found: "x" } }) });
  assert.deepEqual(switchCalls(device), []);
  assert.match(errorLogs(device)[0], /device_not_found/);
});

test("log an error when the sensor reports no temperature", () => {
  const device = startScript({ hour: 12, switchOn: false });
  respond(device, { body: JSON.stringify({ isok: true, data: { device_status: {} } }) });
  assert.deepEqual(switchCalls(device), []);
  assert.equal(errorLogs(device).length, 1);
});
