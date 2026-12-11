import { describe, expect, it } from "vitest";
import { merge, metrics } from "../shelly";

describe("metrics", () => {
  it("reads a sensor's temperature, humidity, battery and signal", () => {
    const status = { "temperature:0": { tC: 19.7 }, "humidity:0": { rh: 52.5 }, "devicepower:0": { battery: { V: 5.9, percent: 87 } }, wifi: { rssi: -61 } };
    expect(metrics(status)).toEqual({ temperature: 19.7, humidity: 52.5, battery: 87, battery_voltage: 5.9, rssi: -61 });
  });
  it("reads a switch's output as 1 or 0, with its power, energy and own temperature", () => {
    const status = { "switch:0": { output: true, apower: 3.2, voltage: 241.1, current: 0.02, aenergy: { total: 1200.5 }, temperature: { tC: 41.3 } } };
    expect(metrics(status)).toEqual({ output: 1, power: 3.2, voltage: 241.1, current: 0.02, energy: 1200.5, device_temperature: 41.3 });
  });
  it("numbers the metrics of a second component of the same type", () => {
    expect(metrics({ "switch:1": { output: false } })).toEqual({ "output:1": 0 });
  });
  it("ignores what is missing, null or not a number", () => {
    expect(metrics({ ts: 1.5, "temperature:0": { tC: null }, "switch:0": { id: 0, source: "init" }, sys: { mac: "AA" }, cloud: null })).toEqual({});
  });
});

describe("merge", () => {
  it("lays a notification's changes over the known status", () => {
    const status = { "switch:0": { id: 0, output: false, apower: 0 }, wifi: { rssi: -55 } };
    expect(merge(status, { ts: 2.5, "switch:0": { id: 0, output: true } })).toEqual({ "switch:0": { id: 0, output: true, apower: 0 }, wifi: { rssi: -55 } });
  });
  it("takes a component that is not an object as it comes", () => {
    expect(merge({ cloud: { connected: true } }, { cloud: null })).toEqual({ cloud: null });
  });
  it("adds a component it has not seen before", () => {
    expect(merge({}, { "humidity:0": { rh: 50 } })).toEqual({ "humidity:0": { rh: 50 } });
  });
});
