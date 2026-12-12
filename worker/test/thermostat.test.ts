import { describe, expect, it } from "vitest";
import { decide, type Heating } from "../thermostat";
import { minutesLater, NOW } from "./db";

const heating: Heating = { sensor: "sensor", switch: "switch", min_temp: 18, max_temp: 21.5, active_from: "07:00", active_to: "22:00", hold_minutes: 15, stale_minutes: 180, mode: "auto", boost_until: null, pause_until: null };
const reading = (value: number, minutesAgo = 5) => ({ value, at: minutesLater(-minutesAgo).toISOString() });
const NIGHT = new Date("2026-12-03T23:00:00Z");

describe("decide", () => {
  it("heats when it is at or below the minimum", () => {
    expect(decide(heating, reading(18), false, NOW)).toEqual({ on: true, why: "cold", reason: "18° is at or below 18°" });
  });
  it("stops when it is at or above the maximum", () => {
    expect(decide(heating, reading(21.5), true, NOW)).toEqual({ on: false, why: "warm", reason: "21.5° is at or above 21.5°" });
  });
  it("carries on as it is between the two", () => {
    expect(decide(heating, reading(19.4), true, NOW)).toEqual({ on: true, why: "between", reason: "19.4° is between 18° and 21.5°, so heating stays on" });
    expect(decide(heating, reading(19.4), false, NOW)).toMatchObject({ on: false, reason: "19.4° is between 18° and 21.5°, so heating stays off" });
  });
  it("stays off between the two when the switch has never said whether it is on", () => {
    expect(decide(heating, reading(19.4), null, NOW)).toMatchObject({ on: false, why: "between" });
  });
  it("stays off outside the active hours, however cold", () => {
    expect(decide(heating, reading(12), true, NIGHT)).toEqual({ on: false, why: "hours", reason: "Outside 07:00 to 22:00" });
  });
  it("stays off when turned off, even during a boost", () => {
    const off: Heating = { ...heating, mode: "off", boost_until: minutesLater(30).toISOString() };
    expect(decide(off, reading(12), true, NOW)).toEqual({ on: false, why: "off", reason: "Heating is turned off" });
  });
  it("heats during a boost, whatever the temperature or hour", () => {
    const boosted = { ...heating, boost_until: new Date("2026-12-03T23:30:00Z").toISOString() };
    expect(decide(boosted, reading(25), false, NIGHT)).toEqual({ on: true, why: "boost", reason: "Boost until 23:30" });
  });
  it("goes back to the thermostat once a boost has run out", () => {
    expect(decide({ ...heating, boost_until: minutesLater(-1).toISOString() }, reading(25), true, NOW)).toMatchObject({ on: false, why: "warm" });
  });
  it("stays off during a pause, however cold, even if a boost is also set", () => {
    const paused = { ...heating, pause_until: minutesLater(30).toISOString(), boost_until: minutesLater(30).toISOString() };
    expect(decide(paused, reading(12), true, NOW)).toEqual({ on: false, why: "pause", reason: "Off until 10:30" });
  });
  it("goes back to the thermostat once a pause has run out", () => {
    expect(decide({ ...heating, pause_until: minutesLater(-1).toISOString() }, reading(12), false, NOW)).toMatchObject({ on: true, why: "cold" });
  });
  it("stays off when the sensor has never reported", () => {
    expect(decide(heating, null, true, NOW)).toEqual({ on: false, why: "stale", reason: "The sensor has never reported a temperature" });
  });
  it("stays off when the sensor's last reading is too old", () => {
    expect(decide(heating, reading(12, 181), true, NOW)).toEqual({ on: false, why: "stale", reason: "No temperature from the sensor since 06:59" });
    expect(decide(heating, reading(12, 180), true, NOW)).toMatchObject({ on: true });
  });
});
