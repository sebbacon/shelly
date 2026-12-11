import json
import runpy
import sys

import pytest
import requests
import websocket

from shelly import device
from shelly.env import ImproperlyConfigured

CONFIG = {
    "sensorId": "sensor1",
    "switchId": 0,
    "minTemp": 18.0,
    "maxTemp": 21.5,
    "startHour": 7,
    "endHour": 22,
    "checkInterval": 5,
    "deviceHost": "device.local",
    "deviceScriptId": 3,
    "deviceScriptName": "Heating",
    "enableDebugWebsocket": True,
    "runOnBoot": True,
}
SECRETS = {"SHELLY_CLOUD_SERVER": "https://cloud.example", "SHELLY_CLOUD_AUTH_KEY": "key"}
TEMPLATE = 'server("__SHELLY_CLOUD_SERVER__", "__SHELLY_SENSOR_ID__", Number("__SHELLY_MIN_TEMP__"))'


class FakeResponse:
    def __init__(self, body):
        self.body = body

    def raise_for_status(self):
        pass

    def json(self):
        return self.body


@pytest.fixture
def rpc_calls(monkeypatch):
    """Record the (method, params) of every RPC sent to the fake device."""
    calls = []

    def post(url, json, timeout):
        assert url == "http://device.local/rpc"
        calls.append((json["method"], json["params"]))
        return FakeResponse({"id": 1, "result": {"method": json["method"]}})

    monkeypatch.setattr(requests, "post", post)
    return calls


@pytest.fixture
def log_socket(monkeypatch):
    """Serve canned debug log messages from a fake websocket."""
    messages = []

    class FakeSocket:
        def recv(self):
            message = messages.pop(0)
            if isinstance(message, BaseException):
                raise message
            return message

    def create_connection(url):
        assert url == "ws://device.local/debug/log"
        return FakeSocket()

    monkeypatch.setattr(websocket, "create_connection", create_connection)
    return messages


@pytest.fixture
def project(monkeypatch, tmp_path):
    """Point the module at a temporary config, template and build directory."""
    monkeypatch.chdir(tmp_path)
    for name, value in SECRETS.items():
        monkeypatch.setenv(name, value)
    config_path = tmp_path / "config.json"
    config_path.write_text(json.dumps(CONFIG))
    template_path = tmp_path / "template.js"
    template_path.write_text(TEMPLATE)
    monkeypatch.setattr(device, "CONFIG_PATH", config_path)
    monkeypatch.setattr(device, "TEMPLATE_PATH", template_path)
    monkeypatch.setattr(device, "BUILD_PATH", tmp_path / "build" / "script.js")
    return tmp_path


def log_message(level, data):
    return json.dumps({"ts": 1630322411.725, "level": level, "data": data})


def test_render_fills_placeholders():
    rendered = device.render(TEMPLATE, CONFIG, SECRETS)
    assert rendered == 'server("https://cloud.example", "sensor1", Number("18.0"))'


def test_render_escapes_values_for_javascript_strings():
    secrets = SECRETS | {"SHELLY_CLOUD_SERVER": 'a"b\\c\nd'}
    assert '"a\\"b\\\\c\\nd"' in device.render(TEMPLATE, CONFIG, secrets)


def test_render_fails_when_config_key_is_missing():
    config = {key: value for key, value in CONFIG.items() if key != "sensorId"}
    with pytest.raises(KeyError, match="sensorId"):
        device.render(TEMPLATE, config, SECRETS)


def test_render_fails_on_unknown_placeholder():
    with pytest.raises(ValueError, match="__SHELLY_TYPO__"):
        device.render("__SHELLY_TYPO__", CONFIG, SECRETS)


def test_rpc_returns_result(rpc_calls):
    result = device.rpc(CONFIG, "Script.List", {})
    assert result == {"method": "Script.List"}
    assert rpc_calls == [("Script.List", {})]


def test_rpc_fails_on_error_response(monkeypatch):
    error = {"code": -105, "message": "not found"}
    monkeypatch.setattr(requests, "post", lambda *args, **kwargs: FakeResponse({"id": 1, "error": error}))
    with pytest.raises(RuntimeError, match="Script.Stop.*not found"):
        device.rpc(CONFIG, "Script.Stop", {"id": 3})


def test_rpc_fails_when_device_host_is_missing():
    with pytest.raises(KeyError, match="deviceHost"):
        device.rpc({}, "Script.List", {})


def test_upload_replaces_code_then_restarts_script(rpc_calls):
    device.upload(CONFIG, "x" * 10)
    assert rpc_calls == [
        ("Script.Stop", {"id": 3}),
        ("Script.PutCode", {"id": 3, "code": "x" * 10, "append": False}),
        ("Script.SetConfig", {"id": 3, "config": {"name": "Heating", "enable": True}}),
        ("Sys.SetConfig", {"config": {"debug": {"websocket": {"enable": True}}}}),
        ("Script.Start", {"id": 3}),
    ]


def test_upload_appends_code_in_chunks(rpc_calls):
    code = "a" * device.CHUNK_SIZE + "b"
    device.upload(CONFIG, code)
    chunks = [params for method, params in rpc_calls if method == "Script.PutCode"]
    assert [chunk["append"] for chunk in chunks] == [False, True]
    assert "".join(chunk["code"] for chunk in chunks) == code


def test_format_log_shows_level_and_text():
    assert device.format_log(log_message(2, "hello\n")).endswith(" [INF] hello")


def test_format_log_fails_on_malformed_message():
    with pytest.raises(json.JSONDecodeError):
        device.format_log("not json")


def test_tail_logs_stops_after_requested_lines(log_socket, capsys):
    log_socket.extend([log_message(2, "one"), log_message(0, "two"), log_message(2, "three")])
    device.tail_logs(CONFIG, lines=2, raw=False)
    out = capsys.readouterr().out.splitlines()
    assert [line.split(" ", 1)[1] for line in out] == ["[INF] one", "[ERR] two"]


def test_tail_logs_prints_raw_messages(log_socket, capsys):
    log_socket.append("raw line\n")
    device.tail_logs(CONFIG, lines=1, raw=True)
    assert capsys.readouterr().out == "raw line\n"


def test_build_command_writes_rendered_script(project):
    device.main(["build"])
    assert (project / "build" / "script.js").read_text() == device.render(TEMPLATE, CONFIG, SECRETS)


def test_build_command_fails_without_secrets(project, monkeypatch):
    monkeypatch.delenv("SHELLY_CLOUD_AUTH_KEY")
    with pytest.raises(ImproperlyConfigured, match="SHELLY_CLOUD_AUTH_KEY"):
        device.main(["build"])


def test_upload_command_builds_and_uploads(project, rpc_calls):
    device.main(["upload"])
    assert ("Script.PutCode", {"id": 3, "code": device.render(TEMPLATE, CONFIG, SECRETS), "append": False}) in rpc_calls


def test_status_command_prints_script_config_and_status(project, rpc_calls, capsys):
    device.main(["status"])
    assert rpc_calls == [("Script.GetConfig", {"id": 3}), ("Script.GetStatus", {"id": 3})]
    assert '{"method": "Script.GetStatus"}' in capsys.readouterr().out


def test_restart_command_stops_then_starts_script(project, rpc_calls):
    device.main(["restart"])
    assert rpc_calls == [("Script.Stop", {"id": 3}), ("Script.Start", {"id": 3})]


def test_log_ping_command_prints_marker_on_device(project, rpc_calls):
    device.main(["log-ping"])
    [(method, params)] = rpc_calls
    assert method == "Script.Eval"
    assert params["code"].startswith('print("log-ping')


def test_logs_command_tails_until_interrupted(project, log_socket, capsys):
    log_socket.extend([log_message(2, "one"), KeyboardInterrupt()])
    device.main(["logs"])
    assert capsys.readouterr().out.endswith("[INF] one\n")


def test_module_runs_as_script(project, monkeypatch):
    monkeypatch.setattr(sys, "argv", ["shelly.device", "--help"])
    monkeypatch.delitem(sys.modules, "shelly.device")
    with pytest.raises(SystemExit) as exit_info:
        runpy.run_module("shelly.device", run_name="__main__")
    assert exit_info.value.code == 0
