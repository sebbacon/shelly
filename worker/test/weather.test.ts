import { describe, expect, it, vi } from "vitest";
import { readings, saveLocation } from "../store";
import { OUTDOOR, recordOutdoor } from "../weather";
import { minutesLater, NOW, testDb, weatherReply } from "./db";

const outdoor = (db: D1Database) => readings(db, OUTDOOR, "temperature", "2026", "2027");
const weather = (temps: number[]) => vi.fn(async (_url: string, _init?: RequestInit) => weatherReply(NOW, temps));

/** A database with the house's location saved. */
async function located() {
  const db = testDb();
  await saveLocation(db, { lat: 51.5074, lon: -0.1278 });
  return db;
}

describe("the outdoor temperature", () => {
  it("is not looked up until a location is saved", async () => {
    const fetcher = weather([3]);
    expect(await recordOutdoor(testDb(), NOW, fetcher)).toBe(false);
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("is kept as readings, one for each hour Open-Meteo gives", async () => {
    const db = await located();
    expect(await recordOutdoor(db, NOW, weather([1.5, 2, 3]))).toBe(true);
    expect(await outdoor(db)).toEqual([["2026-12-03T08:00:00Z", 1.5], ["2026-12-03T09:00:00Z", 2], ["2026-12-03T10:00:00Z", 3]]);
  });
  it("asks for the last day, giving the location to 0.1 of a degree", async () => {
    const fetcher = weather([3]);
    await recordOutdoor(await located(), NOW, fetcher);
    expect(fetcher.mock.calls[0][0]).toBe("https://api.open-meteo.com/v1/forecast?latitude=51.5&longitude=-0.1&current=temperature_2m&hourly=temperature_2m&past_hours=24&forecast_hours=1&timeformat=unixtime");
  });
  it("is not looked up again until Open-Meteo's next quarter hour", async () => {
    const db = await located();
    await recordOutdoor(db, NOW, weather([3]));
    const fetcher = weather([4]);
    expect(await recordOutdoor(db, minutesLater(10), fetcher)).toBe(false);
    expect(await recordOutdoor(db, minutesLater(15), fetcher)).toBe(true);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it("fails loudly when Open-Meteo does", async () => {
    const down = async () => new Response("busy", { status: 503 });
    await expect(recordOutdoor(await located(), NOW, down)).rejects.toThrow("Open-Meteo answered 503");
  });
});

describe("the location", () => {
  it("is kept to 0.1 of a degree", async () => {
    expect(await saveLocation(testDb(), { lat: 51.5074, lon: -0.1278 })).toEqual({ lat: 51.5, lon: -0.1 });
    expect(await saveLocation(testDb(), { lat: -0.04, lon: 0.04 })).toEqual({ lat: 0, lon: 0 });
  });
  it("must be on the globe", async () => {
    await expect(saveLocation(testDb(), { lat: 91, lon: 0 })).rejects.toThrow("lat must be -90 to 90");
    await expect(saveLocation(testDb(), { lat: 0, lon: "west" })).rejects.toThrow("lon must be -180 to 180");
    await expect(saveLocation(testDb(), "here")).rejects.toThrow("location must be null or have lat and lon");
  });
  it("takes the old place's temperatures with it when it changes or is cleared", async () => {
    const db = await located();
    await recordOutdoor(db, NOW, weather([3]));
    expect(await saveLocation(db, null)).toBeNull();
    expect(await outdoor(db)).toEqual([]);
  });
});
