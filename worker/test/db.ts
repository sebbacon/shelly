// An in-memory D1 stand-in (node:sqlite) with the real migrations applied, and sample Shelly frames.
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

export function testDb(): D1Database {
  const sql = new DatabaseSync(":memory:");
  const dir = fileURLToPath(new URL("../../migrations/", import.meta.url).href);
  for (const file of readdirSync(dir).sort()) sql.exec(readFileSync(`${dir}${file}`, "utf8"));
  const prepare = (query: string, args: unknown[] = []) => ({
    bind: (...a: unknown[]) => prepare(query, a),
    first: async () => sql.prepare(query).get(...(args as never[])) ?? null,
    all: async () => ({ results: sql.prepare(query).all(...(args as never[])) }),
    run: async () => {
      sql.prepare(query).run(...(args as never[]));
    },
  });
  const batch = async (statements: { run: () => Promise<void> }[]) => {
    for (const s of statements) await s.run();
  };
  return { prepare, batch } as unknown as D1Database;
}

export const NOW = new Date("2026-12-03T10:00:30Z"); // a Thursday morning, 10:00 in the UK
export const minutesLater = (minutes: number) => new Date(NOW.getTime() + minutes * 60_000);

export const SWITCH = "shelly1pmminig3-34b7dac60a44";
export const SENSOR = "shellyhtg3-3030f9e70704";

/** What the sensor sends each time it wakes. */
export const sensorStatus = (tC: number) =>
  JSON.stringify({
    src: SENSOR,
    dst: "ws",
    method: "NotifyFullStatus",
    params: {
      ts: 1.5,
      "temperature:0": { id: 0, tC, tF: 68 },
      "humidity:0": { id: 0, rh: 52.5 },
      "devicepower:0": { id: 0, battery: { V: 5.9, percent: 87 }, external: { present: false } },
      wifi: { sta_ip: "192.168.1.69", status: "got ip", ssid: "home", rssi: -61 },
    },
  });

/** What the switch sends when it connects. */
export const switchStatus = (output: boolean) =>
  JSON.stringify({
    src: SWITCH,
    dst: "ws",
    method: "NotifyFullStatus",
    params: {
      ts: 1.5,
      "switch:0": { id: 0, source: "init", output, apower: 3.2, voltage: 241.1, current: 0.02, aenergy: { total: 1200.5, by_minute: [0, 0, 0], minute_ts: 1 }, temperature: { tC: 41.3, tF: 106.3 } },
      wifi: { sta_ip: "192.168.1.132", status: "got ip", ssid: "home", rssi: -55 },
    },
  });

export const PLUG = "shellypluspluguk-441d648cea54";

/** What a plug with a coloured light sends when it connects. */
export const plugStatus = (output: boolean) =>
  JSON.stringify({ src: PLUG, dst: "ws", method: "NotifyFullStatus", params: { ts: 1.5, pluguk_ui: {}, "switch:0": { id: 0, source: "init", output, apower: 0, voltage: 238.7 } } });

export const switchChange = (output: boolean, source = "WS_in") => JSON.stringify({ src: SWITCH, dst: "ws", method: "NotifyStatus", params: { ts: 2.5, "switch:0": { id: 0, output, source } } });

/** Open-Meteo's reply: the temperature of each hour up to the one `now` falls in, the last also being the current one. */
export function weatherReply(now: Date, temps: number[]): Response {
  const hour = Math.floor(now.getTime() / 3_600_000) * 3600;
  const time = temps.map((_, i) => hour - (temps.length - 1 - i) * 3600);
  return Response.json({ current: { time: hour, interval: 900, temperature_2m: temps.at(-1) }, hourly: { time, temperature_2m: temps } });
}
