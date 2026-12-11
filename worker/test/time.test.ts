import { describe, expect, it } from "vitest";
import { hhmm, iso, londonMinutes, minute } from "../time";

describe("time", () => {
  it("writes times as UTC without milliseconds", () => {
    expect(iso(new Date("2026-12-03T10:00:30.123Z"))).toBe("2026-12-03T10:00:30Z");
  });
  it("rounds a time down to its minute", () => {
    expect(minute(new Date("2026-12-03T10:00:59Z"))).toBe("2026-12-03T10:00:00Z");
  });
  it("counts minutes after midnight in UK time, in winter and in summer", () => {
    expect(londonMinutes(new Date("2026-12-03T07:30:00Z"))).toBe(450);
    expect(londonMinutes(new Date("2026-07-03T07:30:00Z"))).toBe(510);
    expect(londonMinutes(new Date("2026-07-03T23:30:00Z"))).toBe(30);
  });
  it("shows a time as UK HH:MM", () => {
    expect(hhmm(new Date("2026-07-03T07:05:00Z"))).toBe("08:05");
  });
});
