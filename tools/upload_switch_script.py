#!/usr/bin/env python3
"""Upload the rendered switch script to a Shelly device via Script RPCs."""
from __future__ import annotations

import argparse
import base64
import json
import os
from pathlib import Path
from typing import Any, Dict, Iterable, Optional

import requests

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_CONFIG = ROOT / "config" / "switch_script.json"
DEFAULT_BUILD = ROOT / "build" / "scripts" / "switch_script.js"
DEFAULT_CHUNK_SIZE = 900  # bytes – conservative to avoid RPC limits

REQUIRED_ENV = ["SHELLY_CLOUD_SERVER", "SHELLY_CLOUD_AUTH_KEY"]


def load_config(path: Path) -> Dict[str, Any]:
    if not path.exists():
        raise SystemExit(
            f"Configuration file '{path}' not found. Copy config/switch_script.sample.json and adjust values."
        )
    try:
        with path.open("r", encoding="utf-8") as fh:
            data = json.load(fh)
    except json.JSONDecodeError as exc:
        raise SystemExit(f"Invalid JSON in {path}: {exc}") from exc
    return data


def env_default(name: str, fallback: Optional[str] = None) -> Optional[str]:
    value = os.environ.get(name)
    if value is not None and value != "":
        return value
    return fallback


def require(value: Optional[Any], message: str) -> Any:
    if value in (None, ""):
        raise SystemExit(message)
    return value


def chunk_text(text: str, size: int) -> Iterable[str]:
    for start in range(0, len(text), size):
        yield text[start : start + size]


def rpc_call(session: requests.Session, url: str, method: str, params: Optional[Dict[str, Any]] = None) -> Any:
    payload: Dict[str, Any] = {"id": 1, "method": method}
    if params is not None:
        payload["params"] = params

    response = session.post(url, json=payload, timeout=15)
    response.raise_for_status()
    data = response.json()
    if data.get("error"):
        raise RuntimeError(f"RPC {method} error: {data['error']}")
    return data.get("result")


def configure_debug(session: requests.Session, base_url: str, enable: bool) -> None:
    if not enable:
        return
    try:
        rpc_call(
            session,
            base_url,
            "Sys.SetConfig",
            {"config": {"debug": {"websocket": {"enable": True}}}},
        )
    except Exception as exc:  # pragma: no cover - best effort
        print(f"Warning: failed to enable websocket debug logs: {exc}")


def upload_code(
    host: str,
    code: str,
    script_id: int,
    *,
    use_tls: bool = False,
    username: Optional[str] = None,
    password: Optional[str] = None,
    chunk_size: int = DEFAULT_CHUNK_SIZE,
    script_name: Optional[str] = None,
    run_on_boot: Optional[bool] = None,
    enable_debug: bool = False,
    start_after: bool = True,
) -> None:
    scheme = "https" if use_tls else "http"
    base_url = f"{scheme}://{host}/rpc"
    session = requests.Session()

    if username is not None:
        session.auth = (username, password or "")
    headers = {}
    if username is None and password:
        token = base64.b64encode(f":{password}".encode()).decode()
        headers["Authorization"] = f"Basic {token}"
    if headers:
        session.headers.update(headers)

    script_params = {"id": script_id}
    try:
        rpc_call(session, base_url, "Script.Stop", script_params)
    except Exception as exc:  # pragma: no cover - script may not be running
        print(f"Warning: failed to stop script {script_id}: {exc}")

    first = True
    for chunk in chunk_text(code, chunk_size):
        rpc_call(
            session,
            base_url,
            "Script.PutCode",
            {
                "id": script_id,
                "code": chunk,
                "append": (not first),
            },
        )
        first = False

    if script_name is not None or run_on_boot is not None:
        config_payload: Dict[str, Any] = {}
        if script_name is not None:
            config_payload["name"] = script_name
        if run_on_boot is not None:
            config_payload["enable"] = bool(run_on_boot)
        rpc_call(
            session,
            base_url,
            "Script.SetConfig",
            {"id": script_id, "config": config_payload},
        )

    configure_debug(session, base_url, enable_debug)

    if start_after:
        rpc_call(session, base_url, "Script.Start", script_params)
    print(
        f"Uploaded script to {host} (script id {script_id})"
        + (" and started it." if start_after else ".")
    )


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--config", default=DEFAULT_CONFIG, type=Path)
    parser.add_argument("--script", default=DEFAULT_BUILD, type=Path)
    parser.add_argument("--host")
    parser.add_argument("--script-id", type=int)
    parser.add_argument("--chunk-size", type=int, default=DEFAULT_CHUNK_SIZE)
    parser.add_argument("--no-run", action="store_true", help="Do not start the script after uploading")
    parser.add_argument("--no-debug", action="store_true", help="Do not try to enable websocket debug logs")
    args = parser.parse_args()

    config = load_config(args.config)
    host = args.host or env_default("SHELLY_DEVICE_HOST", str(config.get("deviceHost")))
    host = require(host, "Device host must be set via --host, SHELLY_DEVICE_HOST or config 'deviceHost'.")

    script_id = args.script_id if args.script_id is not None else config.get("deviceScriptId")
    script_id = int(require(script_id, "Set --script-id or 'deviceScriptId' in config/switch_script.json."))

    script_name = config.get("deviceScriptName")
    run_on_boot = config.get("runOnBoot")
    enable_debug = bool(config.get("enableDebugWebsocket", True)) and not args.no_debug

    code_path = Path(args.script)
    if not code_path.exists():
        raise SystemExit(
            f"Rendered script '{code_path}' not found. Run `just build` before uploading."
        )
    code = code_path.read_text(encoding="utf-8")
    if not code.strip():
        raise SystemExit(f"Rendered script '{code_path}' is empty; aborting upload.")

    use_tls = bool(int(env_default("SHELLY_DEVICE_USE_TLS", str(int(bool(config.get("deviceUseTLS", False))))) or 0))
    username = env_default("SHELLY_DEVICE_USERNAME", config.get("deviceUsername"))
    password = env_default("SHELLY_DEVICE_PASSWORD", config.get("devicePassword"))

    upload_code(
        host,
        code,
        script_id,
        use_tls=use_tls,
        username=username,
        password=password,
        chunk_size=args.chunk_size,
        script_name=script_name,
        run_on_boot=run_on_boot,
        enable_debug=enable_debug,
        start_after=not args.no_run,
    )


if __name__ == "__main__":
    main()
