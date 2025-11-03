#!/usr/bin/env python3
"""Stream Shelly debug logs over websocket."""
from __future__ import annotations

import argparse
import base64
import json
import os
import signal
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

import websocket

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_CONFIG = ROOT / "config" / "switch_script.json"

LEVEL_NAMES = {
    0: "ERR",
    1: "WRN",
    2: "INF",
    3: "DBG",
    4: "TRC",
}


def env_default(name: str, fallback: Optional[str] = None) -> Optional[str]:
    value = os.environ.get(name)
    if value is not None and value != "":
        return value
    return fallback


def load_config_host(path: Path) -> dict:
    if not path.exists():
        return {}
    try:
        with path.open("r", encoding="utf-8") as fh:
            return json.load(fh)
    except json.JSONDecodeError:
        return {}


def format_log(message: str, raw: bool) -> str:
    if raw:
        return message.rstrip()
    try:
        data = json.loads(message)
        timestamp = datetime.fromtimestamp(data.get("ts", 0), tz=timezone.utc).astimezone().isoformat()
        level = LEVEL_NAMES.get(data.get("level"), str(data.get("level")))
        text = data.get("data", "").rstrip()
        return f"{timestamp} [{level}] {text}"
    except Exception:
        return message.rstrip()


def make_headers(username: Optional[str], password: Optional[str]) -> list[str]:
    if not username and not password:
        return []
    user = username or ""
    pw = password or ""
    token = base64.b64encode(f"{user}:{pw}".encode()).decode()
    return [f"Authorization: Basic {token}"]


def tail_logs(
    host: str,
    *,
    use_tls: bool,
    username: Optional[str],
    password: Optional[str],
    lines: Optional[int],
    raw: bool,
    skip_tls_verify: bool,
) -> None:
    scheme = "wss" if use_tls else "ws"
    url = f"{scheme}://{host}/debug/log"
    headers = make_headers(username, password)

    counter = {"count": 0}

    def on_message(ws, message):  # type: ignore[override]
        print(format_log(message, raw))
        sys.stdout.flush()
        counter["count"] += 1
        if lines and counter["count"] >= lines:
            ws.close()

    def on_error(ws, error):  # type: ignore[override]
        print(f"Log stream error: {error}", file=sys.stderr)

    def on_open(ws):  # type: ignore[override]
        print(f"Connected to debug log at {url}")

    ws_app = websocket.WebSocketApp(
        url,
        header=headers,
        on_message=on_message,
        on_error=on_error,
        on_open=on_open,
    )
    sslopt = {"cert_reqs": 0} if skip_tls_verify and use_tls else None

    # Gracefully stop on SIGINT/SIGTERM
    def _stop(signum, frame):  # pragma: no cover - manual cancel
        ws_app.close()

    signal.signal(signal.SIGINT, _stop)
    signal.signal(signal.SIGTERM, _stop)

    try:
        ws_app.run_forever(sslopt=sslopt, ping_timeout=1)
    except KeyboardInterrupt:
        ws_app.close()
        raise


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--config", default=DEFAULT_CONFIG, type=Path)
    parser.add_argument("--host")
    parser.add_argument("--lines", type=int, help="Stop after N messages")
    parser.add_argument("--raw", action="store_true", help="Print raw messages without formatting")
    parser.add_argument("--skip-tls-verify", action="store_true")
    args = parser.parse_args()

    config = load_config_host(args.config)

    host = args.host or env_default("SHELLY_DEVICE_HOST", str(config.get("deviceHost")))
    if not host:
        raise SystemExit("Set device host via --host, SHELLY_DEVICE_HOST or config 'deviceHost'.")

    use_tls = bool(int(env_default("SHELLY_DEVICE_USE_TLS", str(int(bool(config.get("deviceUseTLS", False))))) or 0))
    username = env_default("SHELLY_DEVICE_USERNAME", config.get("deviceUsername"))
    password = env_default("SHELLY_DEVICE_PASSWORD", config.get("devicePassword"))

    try:
        tail_logs(
            host,
            use_tls=use_tls,
            username=username,
            password=password,
            lines=args.lines,
            raw=args.raw,
            skip_tls_verify=args.skip_tls_verify,
        )
    except KeyboardInterrupt:  # pragma: no cover - interactive path
        print("Interrupted log stream.", file=sys.stderr)


if __name__ == "__main__":
    main()
