-- The heating settings gain pause_until: heating is off until then whatever the temperature
-- (the opposite of boost_until). Settings saved before this have no pause.
UPDATE settings SET value = json_set(value, '$.pause_until', NULL) WHERE key = 'heating';
