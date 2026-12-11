"""Build the boiler thermostat script and manage it on the Shelly switch."""
import argparse
import itertools
import json
import os
from datetime import datetime, timezone
from pathlib import Path

import requests
import websocket

from shelly.env import ensure_env

ROOT = Path(__file__).resolve().parent.parent
TEMPLATE_PATH = ROOT / "switch_script.js"
CONFIG_PATH = ROOT / "config" / "switch_script.json"
BUILD_PATH = ROOT / "build" / "scripts" / "switch_script.js"

CHUNK_SIZE = 900  # characters per Script.PutCode call, to stay under the device's RPC size limit
LOG_LEVELS = ["ERR", "WRN", "INF", "DBG", "TRC"]


def render(template, config, secrets):
    values = {
        "__SHELLY_CLOUD_SERVER__": secrets["SHELLY_CLOUD_SERVER"],
        "__SHELLY_CLOUD_AUTH_KEY__": secrets["SHELLY_CLOUD_AUTH_KEY"],
        "__SHELLY_SENSOR_ID__": config["sensorId"],
        "__SHELLY_SWITCH_ID__": config["switchId"],
        "__SHELLY_MIN_TEMP__": config["minTemp"],
        "__SHELLY_MAX_TEMP__": config["maxTemp"],
        "__SHELLY_START_HOUR__": config["startHour"],
        "__SHELLY_END_HOUR__": config["endHour"],
        "__SHELLY_CHECK_INTERVAL__": config["checkInterval"],
    }
    for placeholder, value in values.items():
        # Every placeholder sits inside a JS string literal; JSON string escaping is valid JS
        template = template.replace(placeholder, json.dumps(str(value))[1:-1])
    if "__SHELLY_" in template:
        raise ValueError(f"Unrendered placeholder left in switch script:\n{template}")
    return template


def build(config):
    ensure_env()
    code = render(TEMPLATE_PATH.read_text(), config, os.environ)
    BUILD_PATH.parent.mkdir(parents=True, exist_ok=True)
    BUILD_PATH.write_text(code)
    return code


def rpc(config, method, params):
    response = requests.post(
        f"http://{config['deviceHost']}/rpc",
        json={"id": 1, "method": method, "params": params},
        timeout=15,
    )
    response.raise_for_status()
    reply = response.json()
    if "error" in reply:
        raise RuntimeError(f"RPC {method} failed: {reply['error']}")
    return reply["result"]


def upload(config, code):
    script = {"id": config["deviceScriptId"]}
    rpc(config, "Script.Stop", script)
    for start in range(0, len(code), CHUNK_SIZE):
        chunk = code[start : start + CHUNK_SIZE]
        rpc(config, "Script.PutCode", script | {"code": chunk, "append": start > 0})
    script_config = {"name": config["deviceScriptName"], "enable": config["runOnBoot"]}
    rpc(config, "Script.SetConfig", script | {"config": script_config})
    debug_config = {"debug": {"websocket": {"enable": config["enableDebugWebsocket"]}}}
    rpc(config, "Sys.SetConfig", {"config": debug_config})
    rpc(config, "Script.Start", script)


def format_log(message):
    entry = json.loads(message)
    timestamp = datetime.fromtimestamp(entry["ts"], tz=timezone.utc).astimezone().isoformat()
    return f"{timestamp} [{LOG_LEVELS[entry['level']]}] {entry['data'].rstrip()}"


def tail_logs(config, lines, raw):
    socket = websocket.create_connection(f"ws://{config['deviceHost']}/debug/log")
    for _ in range(lines) if lines else itertools.count():
        message = socket.recv()
        print(message.rstrip() if raw else format_log(message), flush=True)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("build", help="render the script template into build/")
    commands.add_parser("upload", help="build the script, upload it and restart it")
    commands.add_parser("status", help="show the script slot's config and status")
    commands.add_parser("restart", help="stop then start the script")
    commands.add_parser("log-ping", help="print a marker line in the device's debug log")
    logs = commands.add_parser("logs", help="stream the device's debug log")
    logs.add_argument("--lines", type=int, help="stop after this many lines")
    logs.add_argument("--raw", action="store_true", help="print messages unparsed")
    args = parser.parse_args(argv)

    config = json.loads(CONFIG_PATH.read_text())
    script = {"id": config["deviceScriptId"]}
    match args.command:
        case "build":
            build(config)
            print(f"Wrote rendered script to {BUILD_PATH}")
        case "upload":
            upload(config, build(config))
            print(f"Uploaded and started script {script['id']} on {config['deviceHost']}")
        case "status":
            for method in ("Script.GetConfig", "Script.GetStatus"):
                print(method, json.dumps(rpc(config, method, script)))
        case "restart":
            rpc(config, "Script.Stop", script)
            rpc(config, "Script.Start", script)
            print(f"Restarted script {script['id']} on {config['deviceHost']}")
        case "log-ping":
            marker = f"log-ping at {datetime.now(timezone.utc).isoformat()}"
            rpc(config, "Script.Eval", script | {"code": f'print("{marker}")'})
            print(f"Sent '{marker}'; look for it in `just logs`")
        case "logs":
            try:
                tail_logs(config, args.lines, args.raw)
            except KeyboardInterrupt:
                pass


if __name__ == "__main__":
    main()
