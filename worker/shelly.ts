// Reading what a Shelly Gen2+ device says about itself. A status is the object Shelly.GetStatus
// returns: one entry per component, keyed "type" or "type:id" (docs/gen2/General/Notifications).

export type Status = Record<string, unknown>;

/** The numbers worth keeping a history of: component type, where the value is in it, and what we call it. */
const METRICS: [type: string, path: string[], metric: string][] = [
  ["temperature", ["tC"], "temperature"],
  ["humidity", ["rh"], "humidity"],
  ["devicepower", ["battery", "percent"], "battery"],
  ["devicepower", ["battery", "V"], "battery_voltage"],
  ["switch", ["output"], "output"],
  ["switch", ["apower"], "power"],
  ["switch", ["voltage"], "voltage"],
  ["switch", ["current"], "current"],
  ["switch", ["aenergy", "total"], "energy"],
  ["switch", ["temperature", "tC"], "device_temperature"],
  ["wifi", ["rssi"], "rssi"],
];

const dig = (value: unknown, path: string[]): unknown => path.reduce<unknown>((v, key) => (v && typeof v === "object" ? (v as Status)[key] : undefined), value);

/**
 * The metrics found in a status, or in the part of one that a notification carries.
 * On/off values become 1 or 0. A component with an id above 0 gets it as a suffix ("output:1").
 */
export function metrics(status: Status): Record<string, number> {
  const found: Record<string, number> = {};
  for (const [key, component] of Object.entries(status)) {
    const [type, id = "0"] = key.split(":");
    for (const [metricType, path, metric] of METRICS) {
      const value = metricType === type ? dig(component, path) : undefined;
      if (typeof value === "number" || typeof value === "boolean") found[id === "0" ? metric : `${metric}:${id}`] = Number(value);
    }
  }
  return found;
}

/** A known status with a NotifyStatus (or NotifyFullStatus) laid over it. */
export function merge(status: Status, params: Status): Status {
  const merged = { ...status };
  for (const [key, component] of Object.entries(params)) {
    if (key === "ts") continue;
    merged[key] = component && typeof component === "object" ? { ...(status[key] as Status | undefined), ...component } : component;
  }
  return merged;
}
