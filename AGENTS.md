# New repo setup

## General

- For secrets, use environment variables in a .env file; maintain a set of default values in .env.sample, and raising ImproperlyConfigured when production secrets are absent to fail fast
- You have access to github's `gh` cli tool. Use it for repo management and configuration, and anything else you might need it for, but always ask before any operations that might write to github

## Python projects

### Setup

- Use `uv` for package management; `uv venv` to set up a virtualenv
- After `uv init` be sure to remove `hello.py` cruft
- Always start by installing `rust-just` for project-specific commands and `pytest` for testing
- Then create a justfile with the first two commands, and consider the others:
  - `clean` - runs `ruff` and `isort` with autofixing options
  - `test` - runs tests
  - `dev` - starts up any servers in dev mode (e.g. with auto reloading)
  - `build` - creates assets, e.g. for a static site generator
  - `covereage` - run coverage tests
- Manage all one-off commands via just, unless using Django, when these should be management commands (where appropriate)

### When using Django

- Make use of htmx for buttery transitions, where appropriate
- Load settings from env vars, reading a local .env for dev and raising ImproperlyConfigured when production secrets are absent to fail fast

### About this repo

It's for managing home automation with the shelly ecosystem, without Shelly's cloud: a Cloudflare Worker at home.bacon.boutique that the devices connect to over their outbound websocket. See README.md.

- `worker/` (TypeScript), `web/` (plain HTML pages with an inline script) and `migrations/` (D1) are the site. The thermostat runs in the Worker; there is no script on any device.
- `just dev` serves it locally at `http://127.0.0.1:8787` with secrets from `.env`; `just smoke` then runs pretend devices through the whole flow. `just check` runs every test and a dry-run deploy.
- Worker coverage must stay at 100% (`just coverage`).
- The production secrets live in the macOS Keychain: `security find-generic-password -s home-dashboard-password -w` (site login, Worker secret `DASHBOARD_PASSWORD`) and `-s home-device-token` (Worker secret `DEVICE_TOKEN`, also in `.env` for `just connect`). Never print them.
- Wrangler sees two Cloudflare accounts; set `CLOUDFLARE_ACCOUNT_ID=fb9ab40cdce816ce4327cbc15a545761` (the one holding `energy` and `family`) when running it by hand.
- `shelly/` is only the Python scraper that mirrors Shelly's API docs into `docs/gen2/`; consult those docs before using a device API.
- Connecting or reconfiguring a real device (`just connect`), and anything that deploys, changes production. Ask first.

I currently have the following devices:

#### Boiler switch

Connected to my combi boiler; when the switch is on, my central heating is on

- device type: Shelly 1PM Mini Gen 3
- Device Model: S3SW-001P8EU
- Device id: 34b7dac60a44
- device IP: 192.168.1.132

#### Humidity and Temperature sensor

- device type: Shelly H&T G3
- Device Model: S3SN-0U12A
- device id: 3030f9e70704
- device IP: 192.168.1.69

#### Plug

A smart plug; switched by hand from the home page

- device type: Shelly Plus Plug UK
- Device Model: SNPL-00112UK
- device id: 441d648cea54
- device IP: 192.168.1.11

### General usage

- For new functionality, write tests first, and confirm they fail as expected
- For new bugs, also write tests first
- When investigating bugs, consider temporarily adding debug print statements to help you track problems
- Tests should be specific, named imperatively, and be arranged for legibility. For example, not too many tests in a module; each test should be a few lines long unless it's a smoketest or similar; fixtures should also be legible
- If there's more than one good way to approach writing a feature, ask me for my preference
- Do not write code which has fallbacks or other default values, unless asked. For example, never do bare excepts. As an example, if keys are missing in dicts, then allow the exception to propagate. In general, ALWAYS fail noisily, to maximise the amount of information available at runtime for debugging problems
- Type hints are optional; use them where they clarify a signature, and don't add or strip them for their own sake.
- When writing code against things that are hard to test, such as third party APIs, also write smoketests that excercise an entire flow, using live tokens, and use them in debugging loops. However, exercise extreme caution about any test operations that might write to a production service; always stop and ask what you should do first, including suggesting obtaining read-only PATs for such tests (if possible)
- When adding code, run `just coverage` to check the coverage. Always aim to have 100% coverage.
