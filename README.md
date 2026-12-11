# Shelly Automation Toolkit

This repository manages home automation built on Shelly devices. It has two parts:

- **A heating thermostat** (`switch_script.js`) that runs on the Shelly 1PM Mini Gen 3 wired to the boiler, plus tooling to build, upload and debug it.
- **A documentation scraper** that mirrors the Shelly Gen 2+ API reference into Markdown under `docs/gen2/` for quick, offline consultation.

## How the Thermostat Works

Every `checkInterval` minutes the script on the boiler switch:

1. Turns the boiler off and stops there if the time is outside `startHour`–`endHour`. This check is local, so it still happens when the cloud is unreachable.
2. Otherwise asks the Shelly cloud API (`/device/status`) for the H&T sensor's temperature.
3. Turns the boiler on at or below `minTemp`, and off at or above `maxTemp`.

If the cloud call fails or returns something unexpected, the script prints a line starting with `ERROR:` to the debug log, leaves the boiler as it is, and tries again at the next interval.

## Getting Started

1. Create a virtual environment and install dependencies:
   ```sh
   uv venv
   source .venv/bin/activate
   uv sync
   npm install
   ```
2. Copy the environment template and set real values:
   ```sh
   cp .env.sample .env
   # edit .env to supply SHELLY_CLOUD_SERVER and SHELLY_CLOUD_AUTH_KEY
   ```
   The scraper and the build both refuse to run when these secrets are missing.

## Commands

Project tasks live in `justfile`:

- `just clean` – run `ruff` and `isort` with autofix.
- `just test` – execute the pytest suite and the Node tests for the switch script.
- `just coverage` – run pytest with coverage and a missing-lines report.
- `just scrape-docs` – fetch the Shelly Gen 2 API docs and render them into Markdown under `docs/gen2/`.
- `just build` – render `switch_script.js` with values from `.env` and `config/switch_script.json`, writing the upload-ready script to `build/scripts/switch_script.js`.
- `just check` – run `ruff` on the Python tooling and ESLint on the switch script template (with mocked Shelly globals) and its tests.
- `just upload` – run the build and push the rendered script to the configured Shelly device via `Script.PutCode`, restart it, and (optionally) enable websocket debug logs.
- `just status` – print `Script.List`, `Script.GetStatus`, and a code snippet so you can confirm the slot and detect unrendered placeholders.
- `just restart` – stop/start the configured script slot.
- `just log-ping` – fire a one-off `Script.Eval` that prints a marker line to the debug log.
- `just logs` – open a websocket stream to the device’s `/debug/log` endpoint so you can watch `print` statements in real time.

## Switch Script Build Pipeline

The base script (`switch_script.js`) is committed as a template that contains build-time placeholders – keeping it lintable while still matching the Shelly Script snippets documented in [docs/gen2/Scripts](docs/gen2/Scripts/Tutorial/index.md). The rendered artefact used for uploads lives under `build/scripts/switch_script.js`.

1. Copy `config/switch_script.sample.json` to `config/switch_script.json` and adjust the numeric thresholds, switch ID, sensor ID, and device metadata (`deviceHost`, `deviceScriptId`, etc.).
2. Set `SHELLY_CLOUD_SERVER` and `SHELLY_CLOUD_AUTH_KEY` in `.env`. These secrets are interpolated purely at build time so they never end up in source control.
3. Run `just build` to combine the template, config JSON, and environment variables via `tools/render_switch_script.py`. The helper enforces the presence of every field before writing the rendered script into `build/scripts`.

> The generated script matches the upload requirements described in the official tutorial – you can push it chunk-by-chunk via `Script.PutCode` RPCs or the device UI once it has been rendered.

### Linting and testing the Shelly Script template

`npm run lint` (automatically executed by `just check`) uses ESLint 9 with a flat config that mocks the Shelly runtime globals (`Shelly`, `Timer`, `print`). This keeps the template structurally valid while still allowing build-time placeholders such as `__SHELLY_MIN_TEMP__`.

`npm test` (automatically executed by `just test`) runs `tests/switch_script.test.js` with Node's built-in test runner. It fills in the placeholders and runs the script in a sandbox with a fake Shelly runtime, so the thermostat logic can be checked without a device.

### Uploading and Inspecting Logs

```
just upload
```

This stops the target script slot, uploads `build/scripts/switch_script.js` in RPC chunks, (optionally) enables `debug.websocket.enable`, and restarts the script. Tweak credentials and host settings via `.env` or `config/switch_script.json`.

```
just logs -- --lines 20
```

Streams JSON log lines from `ws://<device>/debug/log`, formatting timestamps and levels. Omit `--lines` to tail indefinitely; pass `--raw` for the unparsed payload. Ensure websocket debug logging is enabled first (upload does this automatically when `enableDebugWebsocket` is `true`).

Use `just status` to sanity-check the configured script slot (it prints `Script.List`, `Script.GetStatus`, and the first chunk of code), `just restart` to bounce the slot if it wedges, and `just log-ping` to emit a one-off `print()` so you can verify the log pipeline end-to-end.

## Testing Philosophy

All new behaviour must be covered with tests, aiming for 100% coverage via `just coverage`. The scraper is at 100%; the scripts under `tools/` are only partly covered (their `main` entry points and error paths are untested). `just coverage` measures the Python code only.

## Generating Documentation

Run:
```sh
just scrape-docs
```
This crawls every page under `https://shelly-api-docs.shelly.cloud/gen2/` and writes each one to a matching `index.md` under `docs/gen2/`, stripping navigation chrome so the result is suitable for quick referencing inside this repo.

The scraper first uses `requests` with an embedded copy of Sectigo's Public Server Authentication Root R46 to satisfy modern TLS requirements (see `shelly/certs/sectigo_public_server_authentication_root_r46.pem`). If the local OpenSSL stack cannot build a trust chain, it automatically falls back to invoking `curl` with the same CA bundle so you still get a verified download.
