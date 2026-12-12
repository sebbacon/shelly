# Home

The house's Shelly devices, without Shelly's cloud: a Cloudflare Worker at <https://home.bacon.boutique> that the devices connect to directly. It

- shows a panel for each device with its latest values, and whether it is connected
- keeps a history of everything each device reports, and a log per device (connections, the device's own events, switch changes, failed commands, thermostat decisions)
- runs the central heating thermostat: an H&T sensor's temperature decides whether the boiler switch is on

It follows the same pattern as `../energy` and `../family-planning-clean`: `worker/` (TypeScript, tests in `worker/test/`), `web/` (plain HTML pages), `migrations/` (D1), `wrangler.jsonc`.

The repo also holds a scraper that mirrors Shelly's Gen2+ API reference into `docs/gen2/` (`just scrape-docs`, Python, in `shelly/`).

## How it works

```
H&T sensor ──┐ outbound websocket                         ┌─> D1: devices, readings, events, settings
             ├──> wss://home.bacon.boutique/device/<token> ─> Durable Object "HomeHub" ─┤
Boiler switch┘ <── Switch.Set (RPC over the same socket) ──┘                            └─> thermostat
```

- Every Shelly Gen2+ device can keep an **outbound websocket** open to a server of your choosing (`docs/gen2/ComponentsAndServices/Ws`). Over it the device sends its full status when it connects, each change as it happens, and its events; and the server can call any of the device's RPC methods. A battery sensor is asleep most of the time: it connects, reports and disconnects each time it wakes.
- One Durable Object (`worker/durable.ts`) holds all the sockets, so a page or the cron can always reach a device. The logic is in `worker/hub.ts`. A device is added the first time it connects with the right token; nothing about a device is configured in the code.
- `worker/shelly.ts` lists which numbers in a status are kept as history (temperature, humidity, battery, switch output, power, voltage, current, energy, Wi-Fi signal). To record something new, add a line there and a label in `web/common.js`.
- Readings are stored to the minute (`readings`: device, metric, at, value), so a chatty device writes at most one row per metric per minute.

### The thermostat

The Worker decides (`worker/thermostat.ts`), on every reading from the sensor and every 5 minutes:

1. Off, if the heating is turned off on the home page.
2. Off, during a pause, whatever the temperature.
3. On, during a boost, whatever the temperature or hour.
4. Off outside the active hours.
5. Off if the sensor's last reading is older than the "distrust" limit.
6. On at or below the lower temperature, off at or above the upper one, and unchanged in between.

A boost and a pause are how the boiler is switched by hand: each overrides the thermostat for a set time, after which the thermostat takes over again, and setting one ends the other. The boiler's tile on the home page has a toggle for this. A tap while the boiler is off boosts for an hour; a tap while it is on pauses for an hour; a tap during either ends it. The tile says "Until 13:30, then thermostat" meanwhile. The heating card also has boosts of 30 and 60 minutes, and an Off that lasts until it is switched back.

"On" is sent to the boiler switch as `Switch.Set` with `toggle_after` (15 minutes to start with) and renewed on every check. So the switch needs no script, and if the Worker, Cloudflare or the house's internet goes away, **the boiler turns itself off when the timer runs out and stays off until they are back**. There is no fallback that heats without the Worker.

### Plugs

Any switch that is not the boiler's has two controls on its tile on the home page:

- **A toggle**, sized for a thumb, that turns it on or off at once.
- **On at midnight**: the plug is turned off now and on again at the next 00:00 UK time. This is for an appliance that carries on when its power comes back: set it going, press the button, and it runs after midnight. Until then the tile shows "On at 00:00" with "Cancel"; the toggle turns it on now. Switching the plug by hand, on the site or at its own button, cancels the start.

A plug with a coloured light (the Plus Plug UK) shows the wait: its "off" colour is set to **blue while a start is waiting and red otherwise**, so at the plug green is on, red is off, and blue is off until midnight. This needs the plug's light in its on/off mode (`leds.mode: "switch"` in `PLUGUK_UI.SetConfig`), which was set by hand. The colour is sent again whenever the plug connects.

The pending start is kept in the Worker (D1 `settings`, key `starts`) and carried out by the 5-minute cron, so **it needs the Worker and the house's internet at midnight**. If the plug is not connected then, it is tried on each check until 04:00 and then abandoned, with a line in the plug's log.

Settings (which sensor and switch, temperatures, hours, timer, distrust limit) are on the Settings page and stored in D1. The thermostat does nothing until a sensor and a switch are chosen there.

### Pages

- **Home** (`/`): a small tile per device (its main value, a dot for whether it is connected, and a toggle on each plug and on the boiler; a tap on the icon or on the word On/Off does the same, and "More" leads to the device's page), then the heating (state, why, the last day's temperature indoors and outdoors with the boiler's on periods, boost and off).
- **Device** (`/device?id=…`): every value the device reports, a chart of each over 24 hours, 7 days or 30 days (hourly averages past two days), its log with a filter, its full last status, and a field to name it.
- **Settings** (`/settings`): the thermostat, the house's position for the outdoor temperature, and how to connect a device.

The outdoor temperature comes from [Open-Meteo](https://open-meteo.com) (free, no key), once a latitude and longitude are saved on the Settings page. Only 0.1 of a degree (about 10 km) is kept and sent. The cron fetches the current temperature each quarter of an hour, with the last 24 hours' hourly values to fill any gap, and keeps them in `readings` under the device id `outdoor` (metric `temperature`), so `/api/readings` serves them too. The thermostat takes no notice of it. If Open-Meteo fails, that cron run fails in the Worker's logs after the thermostat has run, and the chart's outdoor line stops until it answers again.

The site can be pinned to a phone's home screen (Share, then "Add to Home Screen"): it has an icon and a web app manifest, which are served without signing in.

Sign-in is one shared password at `/login`, remembered for a year. Scripts can send it with HTTP Basic auth.

Both secrets are in the macOS Keychain, as with `energy`: the site password under `home-dashboard-password` and the device token under `home-device-token` (`security find-generic-password -s home-dashboard-password -w`). The Worker secrets `DASHBOARD_PASSWORD` and `DEVICE_TOKEN` were set from them; changing the password signs everyone out, and changing the token means reconnecting every device.

### Using the data from other apps

- `GET /api/readings?device=<id>&metric=<name>&from=<UTC time>[&to=<UTC time>]` returns `{"readings": [[at, value], …]}`. It accepts `Authorization: Bearer <API_TOKEN>` (a Worker secret that opens nothing else), so another Worker such as `energy` can fetch, say, the boiler's `output` or `energy`.
- Or bind this D1 database (`home`) in the other Worker's `wrangler.jsonc` and query `readings` directly; all times are UTC ISO strings, as in `energy`.

## Development

```sh
uv venv && uv sync      # the docs scraper and its tests
npm install
cp .env.sample .env     # local secrets for `just dev`
just test               # Worker tests, page parse check, scraper tests
just coverage           # the Worker's coverage must be 100%
just dev                # the site at http://127.0.0.1:8787, with a local database
just smoke              # with `just dev` running: pretend devices exercise the whole flow
just check              # tests, typecheck and a dry-run deploy
```

`just smoke` (`scripts/fake_device.mjs`) is the only test of the real websocket path, because websockets on a Durable Object exist only in the Workers runtime. It refuses to run against anything but a local Worker.

## Setting it up

This was done on 11 December 2026; the steps are kept for rebuilding it or adding a device.

1. The database `home` exists and its id is in `wrangler.jsonc`. Wrangler sees two Cloudflare accounts, so set `CLOUDFLARE_ACCOUNT_ID` (the account that holds `energy` and `family`) when running it by hand.
2. Set the Worker secrets, each with `npx wrangler secret put <NAME>`: `DASHBOARD_PASSWORD`, `DEVICE_TOKEN` (long and random; it is in the address each device is given) and optionally `API_TOKEN`. The Worker refuses every request while either of the first two is missing.
3. `just deploy` applies the migrations and deploys; the custom domain `home.bacon.boutique` is created by the deploy. To deploy on every push to `main` instead (`.github/workflows/deploy.yml`), give the GitHub repo the secret `CLOUDFLARE_API_TOKEN` (Workers Scripts, Workers Routes and D1 edit) and the variable `CLOUDFLARE_ACCOUNT_ID`, as in `energy`.
4. Put the same `DEVICE_TOKEN` and `HOME_WS_URL=wss://home.bacon.boutique` in `.env`, then connect each device from the home network:
   ```sh
   just connect 192.168.1.69                    # the H&T: press its button first to wake it
   just connect 192.168.1.132 --stop-script 1   # the boiler switch, retiring its old thermostat script
   ```
   This sets the device's outbound websocket and restarts it. `--stop-script` stops the old "Heating Controller" script and turns off its run-on-startup, so it cannot fight the Worker; the script stays on the device.
5. On the Settings page choose the sensor and the switch. The thermostat starts at once.

Checked on the real devices: the switch (firmware 1.1.99) connects with its built-in certificate bundle, and each renewed "on" restarts its 15-minute timer. Still to watch: how often the H&T reports when the temperature is steady. If it is quiet for longer than the "distrust" limit (3 hours to start with), heating stops until it next reports; raise the limit to suit.

Shelly's cloud can then be turned off in each device's settings, or left on so the Shelly app still works; the site does not use it. `SHELLY_CLOUD_SERVER` and `SHELLY_CLOUD_AUTH_KEY` in `.env` are no longer read.

Readings and log lines are kept for ever at present; at about 1,500 rows a day per mains-powered metering device that is far inside D1's limits for years.

## Shelly API docs

`just scrape-docs` crawls `https://shelly-api-docs.shelly.cloud/gen2/` into `docs/gen2/`, one `index.md` per page with the navigation stripped. It verifies TLS with an embedded copy of Sectigo's root (`shelly/certs/`), falling back to `curl` with the same bundle if the local OpenSSL cannot build the chain.
