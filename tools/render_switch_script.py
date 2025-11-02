#!/usr/bin/env python3
"""Render the Shelly switch script with values from env + config."""
from __future__ import annotations

import argparse
import json
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_TEMPLATE = ROOT / "switch_script.js"
DEFAULT_CONFIG = ROOT / "config" / "switch_script.json"
DEFAULT_OUTPUT = ROOT / "build" / "scripts" / "switch_script.js"

STRING_PLACEHOLDERS = {
    "__SHELLY_CLOUD_SERVER__": "SHELLY_CLOUD_SERVER",
    "__SHELLY_CLOUD_AUTH_KEY__": "SHELLY_CLOUD_AUTH_KEY",
    "__SHELLY_SENSOR_ID__": "sensorId",
}

NUMERIC_PLACEHOLDERS = {
    "__SHELLY_SWITCH_ID__": "switchId",
    "__SHELLY_MIN_TEMP__": "minTemp",
    "__SHELLY_MAX_TEMP__": "maxTemp",
    "__SHELLY_START_HOUR__": "startHour",
    "__SHELLY_END_HOUR__": "endHour",
    "__SHELLY_CHECK_INTERVAL__": "checkInterval",
}


def escape_js(value: str) -> str:
    return (
        value.replace("\\", "\\\\")
        .replace("\"", "\\\"")
        .replace("\n", "\\n")
        .replace("\r", "\\r")
    )


def load_config(path: Path) -> dict:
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


def ensure_env(var: str) -> str:
    value = os.environ.get(var)
    if not value:
        raise SystemExit(f"Environment variable '{var}' must be set before building the switch script.")
    return value


def render(template_path: Path, output_path: Path, config: dict) -> None:
    content = template_path.read_text(encoding="utf-8")

    replacements: dict[str, str] = {}

    for placeholder, env_var in STRING_PLACEHOLDERS.items():
        if env_var in ("sensorId",):
            raw = str(config.get(env_var))
            if not raw:
                raise SystemExit(f"Missing '{env_var}' in configuration file.")
        else:
            raw = ensure_env(env_var)
        replacements[placeholder] = escape_js(raw)

    for placeholder, key in NUMERIC_PLACEHOLDERS.items():
        if key not in config:
            raise SystemExit(f"Missing '{key}' in configuration file.")
        replacements[placeholder] = str(config[key])

    for placeholder, value in replacements.items():
        content = content.replace(placeholder, value)

    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(content, encoding="utf-8")
    print(f"Wrote rendered script to {output_path}")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--template", default=DEFAULT_TEMPLATE, type=Path)
    parser.add_argument("--config", default=DEFAULT_CONFIG, type=Path)
    parser.add_argument("--output", default=DEFAULT_OUTPUT, type=Path)
    args = parser.parse_args()

    config = load_config(args.config)
    render(args.template, args.output, config)


if __name__ == "__main__":
    main()
