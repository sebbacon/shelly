// home.bacon.boutique: the house's Shelly devices, without Shelly's cloud.
//
// Each device is set to open an outbound websocket to /device/<DEVICE_TOKEN>. The Worker keeps
// what they report in D1, runs the heating thermostat, and serves the dashboard.
//
//   GET  /device/<token>      a device's websocket (the token, not the site login)
//   GET  /api/home            home page: every device's latest values, and the heating
//   GET  /api/device?id=&hours=  device page: history and log
//   POST /api/device          rename a device
//   POST /api/heating         save the thermostat settings
//   POST /api/heating/mode    turn the heating off, or back to automatic
//   POST /api/heating/boost   heat for N minutes regardless
//   POST /api/heating/pause   stay off for N minutes regardless
//   POST /api/location        save where the house is, for the outdoor temperature (Open-Meteo)
//   POST /api/switch          turn a switch on or off by hand (not the boiler's: the thermostat owns that)
//   POST /api/switch/delay    turn a plug off now and on at midnight UK time, or cancel that
//   GET  /api/readings?device=&metric=&from=&to=  raw history, for other apps (Bearer API_TOKEN, or the site login)
//   cron */5 * * * *          run the thermostat, renewing the boiler's auto-off timer, carry out delayed starts,
//                             and fetch the outdoor temperature when a new one is due
//   GET/POST /login, /logout  sign-in form; one-year session cookie
//   everything else           static pages from web/ (/, /device, /settings)
//
// Everything except /login, /device/<token>, the icons and a Bearer-authorised /api/readings needs a session
// cookie, or HTTP Basic auth with DASHBOARD_PASSWORD.

import { gate, passwordOk } from "./auth";
import { BadRequest, deviceView, getDevice, homeView, loadHeating, readings, renameDevice, saveHeating, saveLocation, setMode, setOverride } from "./store";
import { recordOutdoor } from "./weather";

export { HomeHub } from "./durable";

export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  HUB: DurableObjectNamespace;
  DASHBOARD_PASSWORD: string;
  /** In the websocket address given to each device. */
  DEVICE_TOKEN: string;
  /** Lets another app read /api/readings. Until it is set, only a signed-in browser can. */
  API_TOKEN?: string;
}

/** The icons and web app manifest. A phone pinning the site asks for them without the session cookie, and they say nothing about the house. */
const PUBLIC = new Set(["/icon.svg", "/icon-192.png", "/icon-512.png", "/apple-touch-icon.png", "/manifest.webmanifest"]);

const noStore = { headers: { "cache-control": "no-store" } };
const error = (status: number, message: string) => Response.json({ error: message }, { status, ...noStore });
const json = (body: unknown) => Response.json(body, noStore);

function requireSecrets(env: Env): void {
  for (const name of ["DASHBOARD_PASSWORD", "DEVICE_TOKEN"] as const) {
    if (!env[name]) throw new Error(`The Worker secret ${name} is not set`);
  }
}

/** Ask the Durable Object that holds the devices' websockets. */
function hub(env: Env, path: string, body?: unknown): Promise<Response> {
  const stub = env.HUB.get(env.HUB.idFromName("home"));
  return stub.fetch(`https://hub${path}`, body === undefined ? undefined : { method: "POST", body: JSON.stringify(body) });
}

/** Run a handler that validates its input, turning BadRequest into a 400. */
async function validated(run: () => Promise<Response>): Promise<Response> {
  try {
    return await run();
  } catch (e) {
    if (e instanceof BadRequest || e instanceof SyntaxError) return error(400, e.message);
    throw e;
  }
}

/** Change the heating, then run the thermostat at once so the boiler follows. */
async function heatingChange(env: Env, change: () => Promise<unknown>): Promise<Response> {
  return validated(async () => {
    await change();
    await hub(env, "/tick");
    return json((await homeView(env.DB, new Date())).heating);
  });
}

/** The id of a device that may be switched by hand: one that has connected and is not the thermostat's. */
async function manualDevice(env: Env, device: unknown): Promise<string> {
  if (typeof device !== "string" || !(await getDevice(env.DB, device))) throw new BadRequest("no such device");
  if (device === (await loadHeating(env.DB)).switch) throw new BadRequest("The thermostat controls this switch; use the heating controls");
  return device;
}

/** Tell a switch to turn on or off. False if it is not connected. */
async function setSwitch(env: Env, device: string, on: boolean): Promise<boolean> {
  return ((await (await hub(env, "/command", { device, method: "Switch.Set", params: { id: 0, on } })).json()) as { sent: boolean }).sent;
}

const notConnected = () => error(503, "The device is not connected");

async function manualSwitch(request: Request, env: Env): Promise<Response> {
  return validated(async () => {
    const { device: named, on } = (await request.json()) as Record<string, unknown>;
    const device = await manualDevice(env, named);
    if (typeof on !== "boolean") throw new BadRequest("on must be true or false");
    if (!(await setSwitch(env, device, on))) return notConnected();
    await hub(env, "/cancel", { device, summary: "Delayed start cancelled: switched by hand" });
    return json({ sent: true });
  });
}

/** Turn a plug off now, to be turned on at midnight by the cron; or cancel that, leaving the plug as it is. */
async function delayedStart(request: Request, env: Env): Promise<Response> {
  return validated(async () => {
    const { device: named, delay } = (await request.json()) as Record<string, unknown>;
    const device = await manualDevice(env, named);
    if (typeof delay !== "boolean") throw new BadRequest("delay must be true or false");
    if (!delay) {
      await hub(env, "/cancel", { device, summary: "Delayed start cancelled" });
      return json({ at: null });
    }
    const { at } = (await (await hub(env, "/delay", { device })).json()) as { at: string | null };
    return at ? json({ at }) : notConnected();
  });
}

/** Save where the house is, and fetch its last day of outdoor temperatures at once so the chart has them. */
async function changeLocation(request: Request, env: Env): Promise<Response> {
  const location = await saveLocation(env.DB, await request.json());
  await recordOutdoor(env.DB, new Date());
  return json(location);
}

async function history(url: URL, env: Env): Promise<Response> {
  return validated(async () => {
    const [device, metric, from, to] = ["device", "metric", "from", "to"].map((name) => url.searchParams.get(name));
    if (!device || !metric || !from) throw new BadRequest("device, metric and from are required");
    const stamp = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
    if (!stamp.test(from) || (to !== null && !stamp.test(to))) throw new BadRequest("from and to must look like 2026-12-03T10:00:00Z");
    return json({ device, metric, readings: await readings(env.DB, device, metric, from, to ?? "9999") });
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    requireSecrets(env);
    const url = new URL(request.url);
    const { pathname } = url;

    const device = pathname.match(/^\/device\/(.+)$/);
    if (device) {
      if (!(await passwordOk(device[1], env.DEVICE_TOKEN))) return new Response("unauthorized", { status: 401 });
      if (request.headers.get("upgrade") !== "websocket") return new Response("expected a websocket", { status: 426 });
      return env.HUB.get(env.HUB.idFromName("home")).fetch(request);
    }

    if (PUBLIC.has(pathname)) return env.ASSETS.fetch(request);

    const bearer = request.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
    const isApp = pathname === "/api/readings" && (await passwordOk(bearer, env.API_TOKEN));
    const denied = isApp ? null : await gate(request, env.DASHBOARD_PASSWORD);
    if (denied) return denied;

    const route = `${request.method} ${pathname}`;
    if (route === "GET /api/readings") return history(url, env);
    if (route === "GET /api/home") return json(await homeView(env.DB, new Date()));
    if (route === "GET /api/device") return validated(async () => json(await deviceView(env.DB, url.searchParams.get("id"), Number(url.searchParams.get("hours")), new Date())));
    if (route === "POST /api/device") return validated(async () => json(await renameDevice(env.DB, await request.json())));
    if (route === "POST /api/heating") return heatingChange(env, async () => saveHeating(env.DB, await request.json()));
    if (route === "POST /api/heating/mode") return heatingChange(env, async () => setMode(env.DB, ((await request.json()) as { mode: unknown }).mode));
    const override = route.match(/^POST \/api\/heating\/(boost|pause)$/);
    if (override) return heatingChange(env, async () => setOverride(env.DB, override[1] as "boost" | "pause", ((await request.json()) as { minutes: unknown }).minutes, new Date()));
    if (route === "POST /api/location") return validated(async () => changeLocation(request, env));
    if (route === "POST /api/switch") return manualSwitch(request, env);
    if (route === "POST /api/switch/delay") return delayedStart(request, env);
    if (pathname.startsWith("/api/")) return new Response("not found", { status: 404 });
    return env.ASSETS.fetch(request);
  },

  async scheduled(_event: ScheduledController, env: Env): Promise<void> {
    requireSecrets(env);
    console.log(`thermostat: ${await (await hub(env, "/tick")).text()}`);
    // Last, so that a failed weather lookup fails this run noisily without holding up the heating.
    if (await recordOutdoor(env.DB, new Date())) console.log("outdoor temperature fetched");
  },
} satisfies ExportedHandler<Env>;
