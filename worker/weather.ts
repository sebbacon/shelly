// The outdoor temperature near the house, from Open-Meteo (free, no key), for the heating chart.
// It is kept in `readings` under the device id "outdoor", metric "temperature", so the chart and
// /api/readings read it like any sensor's.

import { latest, loadLocation, OUTDOOR } from "./store";
import { iso } from "./time";

export { OUTDOOR };

const WEATHER = "https://api.open-meteo.com/v1/forecast";
/** How often Open-Meteo has a new current temperature. */
const SLOT_MS = 15 * 60_000;

interface Reply {
  current: { time: number; temperature_2m: number };
  hourly: { time: number[]; temperature_2m: number[] };
}

/**
 * Fetch the current temperature and each of the last 24 hours', and keep them. The hours fill in
 * the chart the first time and after any gap. Does nothing, and returns false, with no location
 * saved or when the newest temperature kept is still Open-Meteo's latest. Throws if the lookup fails.
 */
export async function recordOutdoor(db: D1Database, now: Date, fetcher: (url: string, init?: RequestInit) => Promise<Response> = fetch): Promise<boolean> {
  const location = await loadLocation(db);
  if (!location) return false;
  const newest = await latest(db, OUTDOOR, "temperature");
  if (newest && now.getTime() - Date.parse(newest.at) < SLOT_MS) return false;
  const response = await fetcher(`${WEATHER}?latitude=${location.lat}&longitude=${location.lon}&current=temperature_2m&hourly=temperature_2m&past_hours=24&forecast_hours=1&timeformat=unixtime`, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`Open-Meteo answered ${response.status}`);
  const { current, hourly } = (await response.json()) as Reply;
  const points = [...hourly.time.map((time, i) => [time, hourly.temperature_2m[i]]), [current.time, current.temperature_2m]];
  await db.batch(points.map(([time, value]) => db.prepare("INSERT OR REPLACE INTO readings (device, metric, at, value) VALUES (?, 'temperature', ?, ?)").bind(OUTDOOR, iso(new Date(time * 1000)), value)));
  return true;
}
