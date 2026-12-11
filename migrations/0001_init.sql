-- Every Shelly that has connected to /device/<token>, keyed by the id it gives itself
-- (e.g. shelly1pmminig3-34b7dac60a44). status is its latest full status (Shelly.GetStatus) as JSON,
-- kept current from its notifications; info is its Shelly.GetDeviceInfo reply.
CREATE TABLE devices (
  id TEXT PRIMARY KEY, name TEXT, info TEXT, status TEXT NOT NULL, connected INTEGER NOT NULL,
  first_seen TEXT NOT NULL, last_seen TEXT NOT NULL);

-- History of every number a device reports (temperature, humidity, battery, output, power, energy...).
-- at is a UTC time to the minute, so each metric keeps at most one value a minute (the last).
CREATE TABLE readings (
  device TEXT NOT NULL, metric TEXT NOT NULL, at TEXT NOT NULL, value REAL NOT NULL,
  PRIMARY KEY (device, metric, at)) WITHOUT ROWID;

-- Each device's log: connections, its own events, switch changes, failed commands and thermostat decisions.
CREATE TABLE events (
  id INTEGER PRIMARY KEY AUTOINCREMENT, device TEXT, at TEXT NOT NULL, kind TEXT NOT NULL,
  summary TEXT NOT NULL, detail TEXT);
CREATE INDEX events_device ON events (device, id);

-- JSON under a key: 'heating' (the thermostat settings) and 'heating_state' (its last decision).
CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
