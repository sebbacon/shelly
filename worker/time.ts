// UK-time helpers. All stored timestamps are UTC ISO strings like 2026-11-02T19:30:00Z,
// so they compare correctly as text.

const londonParts = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London",
  hourCycle: "h23",
  hour: "2-digit",
  minute: "2-digit",
});

export function iso(d: Date): string {
  return d.toISOString().replace(/\.\d{3}Z$/, "Z");
}

/** The start of the minute a time falls in: the resolution readings are stored at. */
export function minute(d: Date): string {
  return `${d.toISOString().slice(0, 16)}:00Z`;
}

/** e.g. "08:05" in UK time. */
export function hhmm(d: Date): string {
  return londonParts.format(d);
}

/** Minutes after midnight, UK local time. */
export function londonMinutes(d: Date): number {
  return toMinutes(hhmm(d));
}

/** The next time it is 00:00 in the UK, strictly after the minute `d` falls in. */
export function nextMidnight(d: Date): Date {
  const guess = Date.parse(minute(d)) + (1440 - londonMinutes(d)) * 60_000;
  // On the days the clocks change the guess is an hour out, at 23:00 or 01:00.
  const past = londonMinutes(new Date(guess));
  return new Date(guess + (past > 720 ? 1440 - past : -past) * 60_000);
}

/** "HH:MM" as minutes after midnight. */
export function toMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}
