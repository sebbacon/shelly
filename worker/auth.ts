// Sign-in for the dashboard. One shared password (DASHBOARD_PASSWORD).
//
// Browsers use a login form (which password managers can fill, including on phones) and get a
// signed one-year session cookie. Scripts (and other apps) can still send HTTP Basic auth.
// Sessions are signed with the password, so changing it signs everyone out.

const COOKIE = "home_session";
const SESSION_SECONDS = 365 * 86_400;
const enc = new TextEncoder();

async function hmac(key: string, message: string): Promise<string> {
  const k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(message)));
  return btoa(String.fromCharCode(...sig)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Constant-time string comparison (via fixed-length digests). */
async function same(a: string, b: string): Promise<boolean> {
  const [x, y] = await Promise.all([a, b].map(async (s) => new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(s)))));
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

export async function passwordOk(supplied: string | null | undefined, password: string | undefined): Promise<boolean> {
  return !!password && typeof supplied === "string" && (await same(supplied, password));
}

/** HTTP Basic auth header carrying the password (any username). */
export async function authorized(header: string | null, password: string | undefined): Promise<boolean> {
  if (!header?.startsWith("Basic ")) return false;
  try {
    return passwordOk(atob(header.slice(6)).split(":").slice(1).join(":"), password);
  } catch {
    return false;
  }
}

export async function makeSession(password: string, nowMs: number): Promise<string> {
  const expires = Math.floor(nowMs / 1000) + SESSION_SECONDS;
  return `${expires}.${await hmac(password, `session:${expires}`)}`;
}

export async function sessionOk(value: string | undefined, password: string | undefined, nowMs: number): Promise<boolean> {
  if (!value || !password) return false;
  const [expires, sig] = value.split(".");
  if (!/^\d+$/.test(expires) || +expires * 1000 <= nowMs || !sig) return false;
  return same(sig, await hmac(password, `session:${expires}`));
}

function cookie(request: Request, name: string): string | undefined {
  for (const part of (request.headers.get("cookie") ?? "").split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return v.join("=");
  }
}

/** Only same-site paths, so the login form can't be used as an open redirect. */
function safeNext(next: string | null): string {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/";
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

function loginPage(next: string, failed: boolean, status = 200): Response {
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sign in · Home</title>
<link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest">
<style>
:root { color-scheme: light dark; --page:#f4f3f0; --card:#fcfcfb; --border:#e3e2de; --text:#0b0b0b; --muted:#52514e; --accent:#2a78d6; }
@media (prefers-color-scheme: dark) { :root { --page:#121211; --card:#1a1a19; --border:#2e2e2c; --text:#f0efec; --muted:#c3c2b7; --accent:#3987e5; } }
body { margin:0; min-height:100vh; display:grid; place-items:center; background:var(--page); color:var(--text); font:15px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; }
form { background:var(--card); border:1px solid var(--border); border-radius:10px; padding:24px; width:min(340px, 90vw); }
h1 { font-size:20px; margin:0 0 16px; }
label { display:block; font-size:13px; color:var(--muted); margin:12px 0 4px; }
input { width:100%; box-sizing:border-box; font:inherit; padding:9px 10px; border:1px solid var(--border); border-radius:7px; background:transparent; color:inherit; }
button { margin-top:18px; width:100%; font:inherit; font-weight:600; padding:10px; border:0; border-radius:7px; background:var(--accent); color:#fff; cursor:pointer; }
.err { color:#e34948; font-size:13px; margin:10px 0 0; }
</style></head><body>
<form method="post" action="/login">
  <h1>Home</h1>
  <input type="hidden" name="next" value="${esc(next)}">
  <label for="u">Username</label><input id="u" name="username" autocomplete="username" value="me">
  <label for="p">Password</label><input id="p" name="password" type="password" autocomplete="current-password" required autofocus>
  ${failed ? '<p class="err" role="alert">Wrong password.</p>' : ""}
  <button type="submit">Sign in</button>
</form></body></html>`;
  return new Response(html, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}

/**
 * Handle /login and /logout, and gate everything else.
 * Returns a Response to send, or null if the request is signed in and should proceed.
 */
export async function gate(request: Request, password: string | undefined, nowMs = Date.now()): Promise<Response | null> {
  const url = new URL(request.url);
  const secure = url.protocol === "https:" ? "; Secure" : "";

  if (url.pathname === "/login") {
    if (request.method === "POST") {
      const form = await request.formData();
      const next = safeNext(form.get("next") as string | null);
      if (await passwordOk(form.get("password") as string | null, password)) {
        return new Response(null, {
          status: 303,
          headers: {
            location: next,
            "set-cookie": `${COOKIE}=${await makeSession(password!, nowMs)}; Max-Age=${SESSION_SECONDS}; Path=/; HttpOnly; SameSite=Lax${secure}`,
          },
        });
      }
      return loginPage(next, true, 401);
    }
    return loginPage(safeNext(url.searchParams.get("next")), false);
  }
  if (url.pathname === "/logout") {
    return new Response(null, { status: 303, headers: { location: "/login", "set-cookie": `${COOKIE}=; Max-Age=0; Path=/; HttpOnly; SameSite=Lax${secure}` } });
  }

  if (await sessionOk(cookie(request, COOKIE), password, nowMs)) return null;
  if (await authorized(request.headers.get("authorization"), password)) return null;

  // No WWW-Authenticate header, so browsers never show the Basic auth popup.
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/data/")) return Response.json({ error: "sign_in_required" }, { status: 401 });
  return new Response(null, { status: 303, headers: { location: `/login?next=${encodeURIComponent(url.pathname + url.search)}` } });
}
