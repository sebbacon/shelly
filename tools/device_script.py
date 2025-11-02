#!/usr/bin/env python3
"""Utility commands for inspecting and controlling Shelly script slots."""
from __future__ import annotations

import argparse
import base64
import json
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

import requests

ROOT = Path(__file__).resolve().parent.parent

try:
    from tools.upload_switch_script import env_default, load_config, require, rpc_call
except ModuleNotFoundError:  # pragma: no cover - script executed directly
    sys.path.insert(0, str(ROOT))
    from tools.upload_switch_script import env_default, load_config, require, rpc_call

DEFAULT_CONFIG = ROOT / "config" / "switch_script.json"


def build_session(host: str, *, username: Optional[str], password: Optional[str]) -> requests.Session:
    session = requests.Session()
    if username:
        session.auth = (username, password or "")
    elif password:  # support password-only authentication
        token = base64.b64encode(f":{password}".encode()).decode()
        session.headers.update({"Authorization": f"Basic {token}"})
    return session


def resolve_device_settings(config_path: Path, override_host: Optional[str], script_id_arg: Optional[int]):
    config = load_config(config_path)

    host = override_host or env_default("SHELLY_DEVICE_HOST", str(config.get("deviceHost")))
    host = require(host, "Device host must be set via --host, SHELLY_DEVICE_HOST or config 'deviceHost'.")

    use_tls = bool(
        int(env_default("SHELLY_DEVICE_USE_TLS", str(int(bool(config.get("deviceUseTLS", False))))) or 0)
    )
    username = env_default("SHELLY_DEVICE_USERNAME", config.get("deviceUsername"))
    password = env_default("SHELLY_DEVICE_PASSWORD", config.get("devicePassword"))

    script_id = script_id_arg if script_id_arg is not None else config.get("deviceScriptId")
    script_id = int(require(script_id, "Set --script-id or 'deviceScriptId' in config/switch_script.json."))

    script_name = config.get("deviceScriptName")

    return host, use_tls, username, password, script_id, script_name


def status_command(args):
    host, use_tls, username, password, script_id, script_name = resolve_device_settings(
        args.config, args.host, args.script_id
    )

    scheme = "https" if use_tls else "http"
    base_url = f"{scheme}://{host}/rpc"
    session = build_session(host, username=username, password=password)

    scripts = rpc_call(session, base_url, "Script.List") or {"scripts": []}
    entries = scripts.get("scripts", [])
    matching = next((item for item in entries if item.get("id") == script_id), None)

    print(f"Device: {host} (TLS={'on' if use_tls else 'off'})")
    print(f"Script slot: {script_id}")
    if matching:
        print("Script info:", json.dumps(matching))
    else:
        print("Warning: script slot not present in Script.List output")

    status = rpc_call(session, base_url, "Script.GetStatus", {"id": script_id}) or {}
    print("Status:", json.dumps(status))

    code = rpc_call(session, base_url, "Script.GetCode", {"id": script_id, "len": 400}) or {}
    snippet = code.get("data", "")
    if snippet:
        has_placeholder = "__SHELLY_" in snippet
        print("Code snippet:")
        print(snippet)
        if has_placeholder:
            print("Warning: unresolved placeholders detected in script code.")
    else:
        print("Warning: script code is empty or unavailable.")

    if script_name:
        print(f"Configured name: {script_name}")


def restart_command(args):
    host, use_tls, username, password, script_id, _ = resolve_device_settings(
        args.config, args.host, args.script_id
    )

    scheme = "https" if use_tls else "http"
    base_url = f"{scheme}://{host}/rpc"
    session = build_session(host, username=username, password=password)

    script_params = {"id": script_id}
    try:
        rpc_call(session, base_url, "Script.Stop", script_params)
    except Exception as exc:  # pragma: no cover - script may already be stopped
        print(f"Warning: failed to stop script: {exc}")
    rpc_call(session, base_url, "Script.Start", script_params)
    print(f"Restarted script {script_id} on {host}")


def log_ping_command(args):
    host, use_tls, username, password, script_id, _ = resolve_device_settings(
        args.config, args.host, args.script_id
    )

    scheme = "https" if use_tls else "http"
    base_url = f"{scheme}://{host}/rpc"
    session = build_session(host, username=username, password=password)

    timestamp = datetime.now(timezone.utc).isoformat()
    code = f'print("log-ping from toolkit at {timestamp}")'
    rpc_call(
        session,
        base_url,
        "Script.Eval",
        {"id": script_id, "code": code},
    )
    print("Sent log ping. Check `just logs` for the printed line.")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)

    common = argparse.ArgumentParser(add_help=False)
    common.add_argument("--config", default=DEFAULT_CONFIG, type=Path)
    common.add_argument("--host")
    common.add_argument("--script-id", type=int)

    sub_status = sub.add_parser("status", parents=[common], help="Show script list, status, and code snippet")
    sub_status.set_defaults(func=status_command)

    sub_restart = sub.add_parser("restart", parents=[common], help="Stop then start the script slot")
    sub_restart.set_defaults(func=restart_command)

    sub_ping = sub.add_parser(
        "log-ping",
        parents=[common],
        help="Execute a print statement via Script.Eval to confirm logs",
    )
    sub_ping.set_defaults(func=log_ping_command)

    args = parser.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
