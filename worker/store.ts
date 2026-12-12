// D1 storage: the devices, the history of what they report, their logs, and the heating settings.

import { merge, metrics, type Status } from "./shelly";
import type { Decision, Heating, Reading } from "./thermostat";
import { iso, minute, nextMidnight } from "./time";

export interface Device {
  id: string;
  name: string | null;
  /** The device's Shelly.GetDeviceInfo reply (model, firmware...), once it has answered. */
  info: Status | null;
  status: Status;
  connected: boolean;
  first_seen: string;
  last_seen: string;
}

export interface HeatingState extends Decision {
  /** When the thermostat last checked, and since when it has made this decision. */
  checked: string;
  since: string;
  /** Why the decision could not be carried out, if it could not. */
  problem: string | null;
}

export type Point = [at: string, value: number];

/** What a new site starts with, until the settings page saves something else. */
export const INITIAL_HEATING: Heating = { sensor: null, switch: null, min_temp: 18, max_temp: 21.5, active_from: "07:00", active_to: "22:00", hold_minutes: 15, stale_minutes: 180, mode: "auto", boost_until: null, pause_until: null };

export class BadRequest extends Error {}

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const HOUR_MS = 3_600_000;
/** How far back a device page can look, in hours. Past two days, values are hourly averages. */
export const RANGES = [24, 168, 720];
const RAW_HOURS = 48;

function need(condition: unknown, message: string): asserts condition {
  if (!condition) throw new BadRequest(message);
}

type DeviceRow = Omit<Device, "info" | "status" | "connected"> & { info: string | null; status: string; connected: number };
const toDevice = (row: DeviceRow): Device => ({ ...row, info: row.info === null ? null : JSON.parse(row.info), status: JSON.parse(row.status), connected: !!row.connected });

const eventInsert = (db: D1Database, device: string | null, kind: string, summary: string, detail: unknown, now: Date) =>
  db.prepare("INSERT INTO events (device, at, kind, summary, detail) VALUES (?, ?, ?, ?, ?)").bind(device, iso(now), kind, summary, detail === null ? null : JSON.stringify(detail));

/** Add a line to a device's log. */
export async function logEvent(db: D1Database, device: string | null, kind: string, summary: string, detail: unknown, now: Date): Promise<void> {
  await eventInsert(db, device, kind, summary, detail, now).run();
}

export async function getDevice(db: D1Database, id: string): Promise<Device | null> {
  const row = await db.prepare("SELECT * FROM devices WHERE id = ?").bind(id).first<DeviceRow>();
  return row ? toDevice(row) : null;
}

/** A device has opened its websocket: add it if it is new, and mark it connected. */
export async function connect(db: D1Database, id: string, now: Date): Promise<Device> {
  await db.batch([
    db
      .prepare("INSERT INTO devices (id, status, connected, first_seen, last_seen) VALUES (?, '{}', 1, ?, ?) ON CONFLICT (id) DO UPDATE SET connected = 1, last_seen = excluded.last_seen")
      .bind(id, iso(now), iso(now)),
    eventInsert(db, id, "connection", "Connected", null, now),
  ]);
  return (await getDevice(db, id))!;
}

export async function disconnect(db: D1Database, id: string, now: Date): Promise<void> {
  await db.batch([db.prepare("UPDATE devices SET connected = 0 WHERE id = ?").bind(id), eventInsert(db, id, "connection", "Disconnected", null, now)]);
}

export async function saveInfo(db: D1Database, id: string, info: unknown): Promise<void> {
  await db.prepare("UPDATE devices SET info = ? WHERE id = ?").bind(JSON.stringify(info), id).run();
}

/**
 * Store a NotifyStatus or NotifyFullStatus from a connected device: bring its status up to date,
 * keep each number it carries as a reading, and log any switch that changed.
 * Returns the metrics the notification carried.
 */
export async function saveStatus(db: D1Database, id: string, params: Status, now: Date): Promise<Record<string, number>> {
  const device = await getDevice(db, id);
  if (!device) throw new Error(`status from ${id}, which has not connected`);
  const status = merge(device.status, params);
  const found = metrics(params);
  const statements = [db.prepare("UPDATE devices SET status = ?, last_seen = ? WHERE id = ?").bind(JSON.stringify(status), iso(now), id)];
  for (const [metric, value] of Object.entries(found)) {
    statements.push(db.prepare("INSERT OR REPLACE INTO readings (device, metric, at, value) VALUES (?, ?, ?, ?)").bind(id, metric, minute(now), value));
  }
  for (const key of Object.keys(params).filter((k) => k.startsWith("switch:"))) {
    const { output, source } = status[key] as { output?: boolean; source?: string };
    const before = (device.status[key] as { output?: boolean } | undefined)?.output;
    if (typeof output === "boolean" && before !== undefined && output !== before) {
      statements.push(eventInsert(db, id, "switch", `Turned ${output ? "on" : "off"} (${source})`, { component: key, output, source }, now));
    }
  }
  await db.batch(statements);
  return found;
}

/** Store the events of a NotifyEvent (button presses, script events, a sensor going to sleep...). */
export async function saveEvents(db: D1Database, id: string, events: { component: string; event: string }[], now: Date): Promise<void> {
  await db.batch(events.map((e) => eventInsert(db, id, "event", `${e.component}: ${e.event}`, e, now)));
}

/** A device's most recent value of a metric. */
export async function latest(db: D1Database, device: string, metric: string): Promise<Reading | null> {
  return db.prepare("SELECT value, at FROM readings WHERE device = ? AND metric = ? ORDER BY at DESC LIMIT 1").bind(device, metric).first<Reading>();
}

async function setting<T>(db: D1Database, key: string): Promise<T | null> {
  const row = await db.prepare("SELECT value FROM settings WHERE key = ?").bind(key).first<{ value: string }>();
  return row ? (JSON.parse(row.value) as T) : null;
}

async function saveSetting(db: D1Database, key: string, value: unknown): Promise<void> {
  await db.prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value").bind(key, JSON.stringify(value)).run();
}

export async function loadHeating(db: D1Database): Promise<Heating> {
  return (await setting<Heating>(db, "heating")) ?? INITIAL_HEATING;
}

export const loadHeatingState = (db: D1Database) => setting<HeatingState>(db, "heating_state");
export const saveHeatingState = (db: D1Database, state: HeatingState) => saveSetting(db, "heating_state", state);

/** Validate and save the settings page's form. The mode and any boost or pause are left as they are. */
export async function saveHeating(db: D1Database, input: unknown): Promise<Heating> {
  need(input && typeof input === "object", "settings must be an object");
  const { sensor, switch: boiler, min_temp, max_temp, active_from, active_to, hold_minutes, stale_minutes } = input as Record<string, unknown>;
  for (const [label, id] of [["sensor", sensor], ["switch", boiler]]) {
    need(id === null || (typeof id === "string" && (await getDevice(db, id))), `${label} must be a device that has connected, or null`);
  }
  need(typeof min_temp === "number" && typeof max_temp === "number" && min_temp >= 5 && max_temp <= 30, "temperatures must be between 5 and 30");
  need(min_temp < max_temp, "the minimum temperature must be below the maximum");
  need(typeof active_from === "string" && TIME.test(active_from) && typeof active_to === "string" && TIME.test(active_to), "times must be HH:MM");
  need(active_from < active_to, "the start time must be before the end time");
  // The thermostat renews "on" every 5 minutes; a shorter hold would let the boiler drop out between checks.
  need(Number.isInteger(hold_minutes) && (hold_minutes as number) >= 10 && (hold_minutes as number) <= 120, "hold_minutes must be 10 to 120");
  need(Number.isInteger(stale_minutes) && (stale_minutes as number) >= 30 && (stale_minutes as number) <= 1440, "stale_minutes must be 30 to 1440");
  const { mode, boost_until, pause_until } = await loadHeating(db);
  const heating = { sensor, switch: boiler, min_temp, max_temp, active_from, active_to, hold_minutes, stale_minutes, mode, boost_until, pause_until } as Heating;
  await saveSetting(db, "heating", heating);
  return heating;
}

/** Turn the heating off, or back to the thermostat. Either way any boost or pause ends. */
export async function setMode(db: D1Database, mode: unknown): Promise<Heating> {
  need(mode === "auto" || mode === "off", 'mode must be "auto" or "off"');
  const heating: Heating = { ...(await loadHeating(db)), mode, boost_until: null, pause_until: null };
  await saveSetting(db, "heating", heating);
  return heating;
}

/**
 * Override the thermostat for this many minutes from now, after which it takes over again:
 * a boost heats and a pause stays off, whatever the temperature or hour. Setting one ends the
 * other, and 0 minutes ends both.
 */
export async function setOverride(db: D1Database, kind: "boost" | "pause", minutes: unknown, now: Date): Promise<Heating> {
  need(Number.isInteger(minutes) && (minutes as number) >= 0 && (minutes as number) <= 240, "minutes must be 0 to 240");
  const current = await loadHeating(db);
  need(current.mode === "auto", "heating is turned off");
  const until = minutes ? iso(new Date(now.getTime() + (minutes as number) * 60_000)) : null;
  const heating: Heating = { ...current, boost_until: kind === "boost" ? until : null, pause_until: kind === "pause" ? until : null };
  await saveSetting(db, "heating", heating);
  return heating;
}

/** The plugs that are off until a delayed start, and when each is to be turned on. */
export const loadStarts = async (db: D1Database) => (await setting<Record<string, string>>(db, "starts")) ?? {};

/** Remember to turn a plug on at the next UK midnight. Returns when that is. */
export async function delayStart(db: D1Database, device: string, now: Date): Promise<string> {
  const at = iso(nextMidnight(now));
  await saveSetting(db, "starts", { ...(await loadStarts(db)), [device]: at });
  await logEvent(db, device, "switch", "Will turn on at midnight", { at }, now);
  return at;
}

/** Forget a plug's delayed start, saying why in its log. False, and nothing done, if it has none. */
export async function endStart(db: D1Database, device: string, kind: string, summary: string, now: Date): Promise<boolean> {
  const { [device]: at, ...others } = await loadStarts(db);
  if (at === undefined) return false;
  await saveSetting(db, "starts", others);
  await logEvent(db, device, kind, summary, { at }, now);
  return true;
}

/** The id the outdoor temperature's readings are kept under; it is not a device. */
export const OUTDOOR = "outdoor";

export interface Location {
  lat: number;
  lon: number;
}

/** Where the house is, to 0.1 of a degree, for the outdoor temperature. Null until the settings page saves it. */
export const loadLocation = (db: D1Database) => setting<Location>(db, "location");

/**
 * Save where the house is, or null for nowhere. Only 0.1 of a degree (about 10 km) is kept, as
 * that is all the weather service needs to be told. The temperatures of the old place are deleted.
 */
export async function saveLocation(db: D1Database, input: unknown): Promise<Location | null> {
  need(input === null || (typeof input === "object" && "lat" in input && "lon" in input), "location must be null or have lat and lon");
  let location: Location | null = null;
  if (input !== null) {
    const { lat, lon } = input as Record<string, unknown>;
    need(typeof lat === "number" && Math.abs(lat) <= 90, "lat must be -90 to 90");
    need(typeof lon === "number" && Math.abs(lon) <= 180, "lon must be -180 to 180");
    const tenth = (n: number) => Math.round(n * 10) / 10 || 0;
    location = { lat: tenth(lat), lon: tenth(lon) };
  }
  await saveSetting(db, "location", location);
  await db.prepare("DELETE FROM readings WHERE device = ?").bind(OUTDOOR).run();
  return location;
}

export async function renameDevice(db: D1Database, input: unknown): Promise<Device> {
  need(input && typeof input === "object", "body must be an object");
  const { id, name } = input as Record<string, unknown>;
  need(typeof id === "string" && (await getDevice(db, id)), "no such device");
  need(typeof name === "string" && name.trim().length <= 60, "name must be text of up to 60 characters");
  await db.prepare("UPDATE devices SET name = ? WHERE id = ?").bind(name.trim() || null, id).run();
  return (await getDevice(db, id))!;
}

/** A metric's readings between two times. With prior, the last one before `from` comes first, so on/off charts know where they start. */
export async function readings(db: D1Database, device: string, metric: string, from: string, to: string, prior = false): Promise<Point[]> {
  const rows = await db
    .prepare("SELECT at, value FROM readings WHERE device = ? AND metric = ? AND at >= ? AND at <= ? ORDER BY at LIMIT 20000")
    .bind(device, metric, from, to)
    .all<Reading>();
  const points = rows.results.map((r): Point => [r.at, r.value]);
  if (!prior) return points;
  const before = await db.prepare("SELECT at, value FROM readings WHERE device = ? AND metric = ? AND at < ? ORDER BY at DESC LIMIT 1").bind(device, metric, from).first<Reading>();
  return before ? [[before.at, before.value], ...points] : points;
}

const summary = ({ status, ...device }: Device) => ({ ...device, metrics: metrics(status) });

/** Everything the home page shows: each device's latest values, and the heating with its last day, indoors and out. */
export async function homeView(db: D1Database, now: Date) {
  const [rows, heating, state, starts, location] = await Promise.all([db.prepare("SELECT * FROM devices ORDER BY first_seen, id").all<DeviceRow>(), loadHeating(db), loadHeatingState(db), loadStarts(db), loadLocation(db)]);
  const from = iso(new Date(now.getTime() - 24 * HOUR_MS));
  const to = iso(now);
  return {
    now: to,
    devices: rows.results.map((row) => summary(toDevice(row))),
    starts,
    location,
    heating: {
      settings: heating,
      state,
      temperature: heating.sensor ? await latest(db, heating.sensor, "temperature") : null,
      outdoor: await latest(db, OUTDOOR, "temperature"),
      chart: {
        from,
        outdoor: await readings(db, OUTDOOR, "temperature", from, to),
        temperature: heating.sensor ? await readings(db, heating.sensor, "temperature", from, to) : [],
        output: heating.switch ? await readings(db, heating.switch, "output", from, to, true) : [],
      },
    },
  };
}

/** A device page: the device, each metric's history over the last `hours`, and its recent log. */
export async function deviceView(db: D1Database, id: string | null, hours: number, now: Date) {
  const device = id === null ? null : await getDevice(db, id);
  need(device, "no such device");
  need(RANGES.includes(hours), `hours must be one of ${RANGES.join(", ")}`);
  const from = iso(new Date(now.getTime() - hours * HOUR_MS));
  const names = await db.prepare("SELECT DISTINCT metric FROM readings WHERE device = ? ORDER BY metric").bind(device.id).all<{ metric: string }>();
  const series: Record<string, Point[]> = {};
  for (const { metric } of names.results) {
    // On/off history is kept whole: averaging the moments it changed would mean nothing.
    if (hours <= RAW_HOURS || metric.startsWith("output")) series[metric] = await readings(db, device.id, metric, from, iso(now), metric.startsWith("output"));
    else series[metric] = await hourly(db, device.id, metric, from);
  }
  const events = await db.prepare("SELECT id, at, kind, summary, detail FROM events WHERE device = ? ORDER BY id DESC LIMIT 300").bind(device.id).all();
  return { now: iso(now), device: { ...device, metrics: metrics(device.status) }, hours, from, hourly: hours > RAW_HOURS, series, events: events.results };
}

async function hourly(db: D1Database, device: string, metric: string, from: string): Promise<Point[]> {
  const rows = await db
    .prepare("SELECT substr(at, 1, 13) || ':00:00Z' AS at, avg(value) AS value FROM readings WHERE device = ? AND metric = ? AND at >= ? GROUP BY substr(at, 1, 13) ORDER BY at")
    .bind(device, metric, from)
    .all<Reading>();
  return rows.results.map((r) => [r.at, r.value]);
}
