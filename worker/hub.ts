// What happens on the devices' websockets, and the thermostat that acts through them.
//
// Each Shelly keeps (or, for a battery sensor, briefly opens) an outbound websocket to
// /device/<token>. Over it the device sends NotifyFullStatus when it connects, NotifyStatus when
// something changes and NotifyEvent for events; and we can call its RPC methods
// (docs/gen2/General/RPCProtocol). The Durable Object in durable.ts owns the sockets and passes
// everything here.

import type { Status } from "./shelly";
import { connect, delayStart, disconnect, endStart, getDevice, latest, loadHeating, loadHeatingState, loadStarts, logEvent, saveEvents, saveHeatingState, saveInfo, saveStatus, type HeatingState } from "./store";
import { decide } from "./thermostat";
import { iso } from "./time";

/** One open websocket. device is null until its first frame says which device it is. */
export interface Sock {
  device: string | null;
  send(text: string): void;
}

interface Frame {
  src?: unknown;
  id?: number;
  method?: string;
  params?: Status;
  result?: unknown;
  error?: { code: number; message: string };
}

/** The id of the boiler relay within its device. */
const SWITCH_COMPONENT = 0;
/** How long after its time a delayed start is still carried out, if the plug was not connected. */
const START_WINDOW_HOURS = 4;
/** A plug's light when it is off: blue while it waits for a delayed start, otherwise red. Each is red, green, blue out of 100. */
const OFF_WAITING = [0, 0, 100];
const OFF = [100, 0, 0];

export class Hub {
  /** Requests we are waiting on an answer to. Lost if the Durable Object sleeps first, which a reply (milliseconds) should always beat. */
  private pending = new Map<number, { method: string }>();
  private nextId = 1;

  constructor(
    private db: D1Database,
    private socks: () => Sock[],
  ) {}

  /** A frame arrived from a device. */
  async message(sock: Sock, text: string, now: Date): Promise<void> {
    const frame = JSON.parse(text) as Frame;
    if (typeof frame.src !== "string" || !frame.src) throw new Error(`frame without a src: ${text}`);
    const id = frame.src;
    if (sock.device !== id) {
      sock.device = id;
      const device = await connect(this.db, id, now);
      if (!device.info) this.rpc(sock, "Shelly.GetDeviceInfo", {});
    }

    if (frame.method === "NotifyFullStatus" || frame.method === "NotifyStatus") {
      const found = await saveStatus(this.db, id, frame.params!, now);
      if (found.output === 1) await this.cancelStart(id, "switch", "Delayed start cancelled: turned on before midnight", now);
      // A plug that was away when its start began or ended has the wrong colour until it is told.
      if (frame.method === "NotifyFullStatus") await this.light(id);
      const heating = await loadHeating(this.db);
      // A new temperature may change the decision; a switch that has just connected needs its orders.
      if ((id === heating.sensor && "temperature" in found) || (id === heating.switch && frame.method === "NotifyFullStatus")) await this.tick(now);
    } else if (frame.method === "NotifyEvent") {
      await saveEvents(this.db, id, frame.params!.events as { component: string; event: string }[], now);
    } else if (frame.id !== undefined && ("result" in frame || "error" in frame)) {
      await this.reply(id, frame, now);
    } else {
      await logEvent(this.db, id, "error", "Sent something unexpected", frame, now);
    }
  }

  private async reply(id: string, frame: Frame, now: Date): Promise<void> {
    const request = this.pending.get(frame.id!);
    this.pending.delete(frame.id!);
    if (frame.error) {
      await logEvent(this.db, id, "error", `${request ? request.method : "A request"} failed: ${frame.error.message}`, frame.error, now);
    } else if (request?.method === "Shelly.GetDeviceInfo") {
      await saveInfo(this.db, id, frame.result);
    }
  }

  /** A device's last websocket has closed. */
  async closed(device: string, now: Date): Promise<void> {
    await disconnect(this.db, device, now);
  }

  private rpc(sock: Sock, method: string, params: Status): void {
    const id = this.nextId++;
    this.pending.set(id, { method });
    sock.send(JSON.stringify({ id, src: "home", method, params }));
  }

  /** Call a method on a device. False if the device is not connected. */
  command(device: string, method: string, params: Status): boolean {
    const sock = this.socks().find((s) => s.device === device);
    if (sock) this.rpc(sock, method, params);
    return !!sock;
  }

  /**
   * Turn on each plug whose delayed start has come. A plug that is not connected is tried again
   * on every check for a few hours, then given up on, so it cannot start at some surprising time.
   */
  async startDue(now: Date): Promise<void> {
    for (const [device, at] of Object.entries(await loadStarts(this.db))) {
      if (at > iso(now)) continue;
      if (this.command(device, "Switch.Set", { id: SWITCH_COMPONENT, on: true })) await this.cancelStart(device, "switch", "Delayed start: turned on", now);
      else if (now.getTime() - Date.parse(at) >= START_WINDOW_HOURS * 3_600_000) await this.cancelStart(device, "error", `Delayed start abandoned: not connected between midnight and 0${START_WINDOW_HOURS}:00`, now);
    }
  }

  /** Turn a plug off now, to be turned on at the next UK midnight. Returns when that is, or null if the plug is not connected. */
  async delay(device: string, now: Date): Promise<string | null> {
    if (!this.command(device, "Switch.Set", { id: SWITCH_COMPONENT, on: false })) return null;
    const at = await delayStart(this.db, device, now);
    await this.light(device);
    return at;
  }

  /** Forget a plug's delayed start, if it has one, saying why in its log. The plug is left as it is. */
  async cancelStart(device: string, kind: string, summary: string, now: Date): Promise<void> {
    if (await endStart(this.db, device, kind, summary, now)) await this.light(device);
  }

  /**
   * Set the colour a plug shows when off, to say whether it is waiting for a delayed start.
   * Only a device with a light component ("pluguk_ui", "plugs_ui"...) in its status has one to set.
   */
  private async light(id: string): Promise<void> {
    const device = await getDevice(this.db, id);
    const ui = Object.keys(device!.status).find((key) => key.endsWith("_ui"));
    if (!ui) return;
    const rgb = id in (await loadStarts(this.db)) ? OFF_WAITING : OFF;
    this.command(id, `${ui.toUpperCase()}.SetConfig`, { config: { leds: { colors: { [`switch:${SWITCH_COMPONENT}`]: { off: { rgb } } } } } });
  }

  /**
   * Run the thermostat: decide, tell the boiler switch, and note the decision.
   * "On" is sent with a timer and renewed on every tick, so if the Worker or the internet
   * goes away the boiler turns itself off when the timer runs out.
   */
  async tick(now: Date): Promise<HeatingState | null> {
    const heating = await loadHeating(this.db);
    if (!heating.sensor || !heating.switch) return null;
    const boiler = await getDevice(this.db, heating.switch);
    const output = (boiler!.status[`switch:${SWITCH_COMPONENT}`] as { output?: boolean } | undefined)?.output ?? null;
    const decision = decide(heating, await latest(this.db, heating.sensor, "temperature"), output, now);

    let sent = true;
    if (decision.on) sent = this.command(heating.switch, "Switch.Set", { id: SWITCH_COMPONENT, on: true, toggle_after: heating.hold_minutes * 60 });
    else if (output !== false) sent = this.command(heating.switch, "Switch.Set", { id: SWITCH_COMPONENT, on: false });

    const before = await loadHeatingState(this.db);
    const changed = !before || before.on !== decision.on || before.why !== decision.why;
    const state: HeatingState = { ...decision, checked: iso(now), since: changed ? iso(now) : before.since, problem: sent ? null : "The boiler switch is not connected, so it could not be told" };
    await saveHeatingState(this.db, state);
    if (changed) await logEvent(this.db, heating.switch, "heating", `Heating ${decision.on ? "on" : "off"}: ${decision.reason}`, decision, now);
    return state;
  }
}
