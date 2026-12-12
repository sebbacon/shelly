// The thermostat's decision: should the boiler be on right now?

import { hhmm, londonMinutes, toMinutes } from "./time";

export interface Heating {
  /** Device ids of the temperature sensor and the boiler switch. Until both are chosen, nothing is switched. */
  sensor: string | null;
  switch: string | null;
  /** Heat at or below min_temp, stop at or above max_temp (°C). */
  min_temp: number;
  max_temp: number;
  /** Only heat between these UK local times ("HH:MM"). */
  active_from: string;
  active_to: string;
  /** Each "on" command lasts this long unless renewed, so the boiler turns itself off if the Worker goes quiet. */
  hold_minutes: number;
  /** A sensor reading older than this is not trusted, and heating stays off. */
  stale_minutes: number;
  mode: "auto" | "off";
  /** Heat until this time whatever the temperature or hour, unless mode is "off". */
  boost_until: string | null;
  /** Stay off until this time whatever the temperature. Set by hand, and never together with a boost. */
  pause_until: string | null;
}

export interface Reading {
  value: number;
  at: string;
}

export interface Decision {
  on: boolean;
  why: "off" | "pause" | "boost" | "hours" | "stale" | "cold" | "warm" | "between";
  reason: string;
}

/** output is whether the boiler switch is on now, or null if it has never said. */
export function decide(heating: Heating, temperature: Reading | null, output: boolean | null, now: Date): Decision {
  if (heating.mode === "off") return { on: false, why: "off", reason: "Heating is turned off" };
  if (heating.pause_until && Date.parse(heating.pause_until) > now.getTime()) {
    return { on: false, why: "pause", reason: `Off until ${hhmm(new Date(heating.pause_until))}` };
  }
  if (heating.boost_until && Date.parse(heating.boost_until) > now.getTime()) {
    return { on: true, why: "boost", reason: `Boost until ${hhmm(new Date(heating.boost_until))}` };
  }
  const minutes = londonMinutes(now);
  if (minutes < toMinutes(heating.active_from) || minutes >= toMinutes(heating.active_to)) {
    return { on: false, why: "hours", reason: `Outside ${heating.active_from} to ${heating.active_to}` };
  }
  if (!temperature) return { on: false, why: "stale", reason: "The sensor has never reported a temperature" };
  if (now.getTime() - Date.parse(temperature.at) > heating.stale_minutes * 60_000) {
    return { on: false, why: "stale", reason: `No temperature from the sensor since ${hhmm(new Date(temperature.at))}` };
  }
  const t = temperature.value;
  if (t <= heating.min_temp) return { on: true, why: "cold", reason: `${t}° is at or below ${heating.min_temp}°` };
  if (t >= heating.max_temp) return { on: false, why: "warm", reason: `${t}° is at or above ${heating.max_temp}°` };
  const on = output === true;
  return { on, why: "between", reason: `${t}° is between ${heating.min_temp}° and ${heating.max_temp}°, so heating stays ${on ? "on" : "off"}` };
}
