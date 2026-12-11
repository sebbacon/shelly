import { describe, expect, it } from "vitest";
import { gate, makeSession } from "../auth";

const SITE = "https://home.example";
const NOW = Date.parse("2026-12-03T10:00:00Z");
const YEAR_MS = 365 * 86_400_000;
const visit = (path: string, init: RequestInit = {}, password: string | undefined = "pw", now = NOW) => gate(new Request(SITE + path, init), password, now);
const login = (fields: Record<string, string>) => visit("/login", { method: "POST", body: new URLSearchParams(fields) });
const withCookie = (value: string, now = NOW) => visit("/", { headers: { cookie: `other=1; home_session=${value}` } }, "pw", now);

describe("the login form", () => {
  it("is shown to anyone, remembering where they were going", async () => {
    const page = await visit("/login?next=/device%3Fid%3D%22x");
    expect(page!.status).toBe(200);
    expect(await page!.text()).toContain('name="next" value="/device?id=&quot;x"');
  });
  it("signs in with the right password and sends the visitor on", async () => {
    const response = await login({ password: "pw", next: "/settings" });
    expect([response!.status, response!.headers.get("location")]).toEqual([303, "/settings"]);
    expect(response!.headers.get("set-cookie")).toMatch(/^home_session=\d+\.[\w-]+; Max-Age=31536000; Path=\/; HttpOnly; SameSite=Lax; Secure$/);
  });
  it("shows the form again for a wrong password", async () => {
    const response = await login({ password: "nope", next: "/" });
    expect(response!.status).toBe(401);
    expect(await response!.text()).toContain("Wrong password.");
  });
  it("will not send a visitor to another site", async () => {
    expect((await login({ password: "pw", next: "//evil.example" }))!.headers.get("location")).toBe("/");
    expect((await login({ password: "pw" }))!.headers.get("location")).toBe("/");
  });
  it("leaves the cookie's Secure flag off over plain http, for local development", async () => {
    const response = await gate(new Request("http://127.0.0.1:8787/login", { method: "POST", body: new URLSearchParams({ password: "pw" }) }), "pw", NOW);
    expect(response!.headers.get("set-cookie")).not.toContain("Secure");
  });
});

describe("a session", () => {
  it("lets a signed-in browser through", async () => {
    expect(await withCookie(await makeSession("pw", NOW))).toBeNull();
  });
  it("ends after a year", async () => {
    expect((await withCookie(await makeSession("pw", NOW), NOW + YEAR_MS))!.status).toBe(303);
  });
  it("ends when the password changes", async () => {
    expect((await withCookie(await makeSession("old", NOW)))!.status).toBe(303);
  });
  it("is refused if malformed", async () => {
    expect((await withCookie("soon.sig"))!.status).toBe(303);
    expect((await withCookie("9999999999"))!.status).toBe(303);
  });
  it("is cleared by /logout", async () => {
    const response = await visit("/logout");
    expect([response!.headers.get("location"), response!.headers.get("set-cookie")]).toEqual(["/login", "home_session=; Max-Age=0; Path=/; HttpOnly; SameSite=Lax; Secure"]);
  });
});

describe("HTTP Basic auth", () => {
  const basic = (value: string) => visit("/api/home", { headers: { authorization: value } });
  it("lets a script through with the password", async () => {
    expect(await basic(`Basic ${btoa("me:pw")}`)).toBeNull();
  });
  it("refuses a wrong or garbled password", async () => {
    expect((await basic(`Basic ${btoa("me:nope")}`))!.status).toBe(401);
    expect((await basic("Basic !!!"))!.status).toBe(401);
  });
  it("refuses everyone when the site has no password", async () => {
    expect((await visit("/api/home", { headers: { authorization: `Basic ${btoa("me:")}` } }, undefined))!.status).toBe(401);
    expect((await visit("/", { headers: { cookie: "home_session=1.x" } }, undefined))!.status).toBe(303);
  });
});
