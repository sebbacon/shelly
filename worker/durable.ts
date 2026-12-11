// The Durable Object that holds every device's websocket. There is one instance ("home"), so a
// command from a page or the cron can always find the device's socket. Sockets are hibernatable:
// the object is only in memory while a frame or request is being handled.

import { Hub, type Sock } from "./hub";

const deviceOf = (ws: WebSocket): string | null => (ws.deserializeAttachment() as { device: string } | null)?.device ?? null;

/** A websocket as the hub sees it. Which device it belongs to is kept on the socket, so it survives hibernation. */
const sock = (ws: WebSocket): Sock => ({
  get device() {
    return deviceOf(ws);
  },
  set device(device) {
    ws.serializeAttachment({ device });
  },
  send: (text) => ws.send(text),
});

export class HomeHub {
  private hub: Hub;

  constructor(
    private state: DurableObjectState,
    env: { DB: D1Database },
  ) {
    this.hub = new Hub(env.DB, () => state.getWebSockets().map(sock));
  }

  async fetch(request: Request): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === "/tick") {
      const now = new Date();
      await this.hub.startDue(now);
      return Response.json(await this.hub.tick(now));
    }
    /* v8 ignore start -- WebSocketPair and 101 responses exist only in the Workers runtime; scripts/fake_device.mjs exercises this against `just dev` */
    if (request.headers.get("upgrade") === "websocket") {
      const pair = new WebSocketPair();
      this.state.acceptWebSocket(pair[1]);
      return new Response(null, { status: 101, webSocket: pair[0] });
    }
    /* v8 ignore stop */
    const { device, method, params, summary } = (await request.json()) as { device: string; method: string; params: Record<string, unknown>; summary: string };
    if (pathname === "/delay") return Response.json({ at: await this.hub.delay(device, new Date()) });
    if (pathname === "/cancel") {
      await this.hub.cancelStart(device, "switch", summary, new Date());
      return new Response(null, { status: 204 });
    }
    return Response.json({ sent: this.hub.command(device, method, params) });
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    if (typeof message !== "string") throw new Error("binary frame from a device");
    await this.hub.message(sock(ws), message, new Date());
  }

  /** Also called for a socket that errored. A device that reconnected before its old socket closed stays connected. */
  async webSocketClose(ws: WebSocket): Promise<void> {
    const device = deviceOf(ws);
    if (device && !this.state.getWebSockets().some((other) => other !== ws && deviceOf(other) === device)) await this.hub.closed(device, new Date());
  }

  webSocketError(ws: WebSocket): Promise<void> {
    return this.webSocketClose(ws);
  }
}
