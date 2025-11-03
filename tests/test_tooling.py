import argparse
import json

import tools.upload_switch_script as upload
import tools.tail_debug_logs as logtail
import tools.device_script as device_script
from tools.render_switch_script import escape_js


class FakeResponse:
    def __init__(self, result=None, error=None):
        self._result = result if result is not None else {}
        self._error = error

    def raise_for_status(self):
        return None

    def json(self):
        if self._error:
            return {"error": self._error}
        return {"result": self._result}


class FakeSession:
    def __init__(self):
        self.auth = None
        self.headers = {}
        self.posts = []

    def post(self, url, json, timeout):
        self.posts.append((url, json, timeout))
        return FakeResponse()


def test_upload_switch_script(monkeypatch, tmp_path, capsys):
    monkeypatch.delenv("SHELLY_DEVICE_HOST", raising=False)
    config_path = tmp_path / "cfg.json"
    config_path.write_text(
        json.dumps(
            {
                "sensorId": "sensor-id",
                "switchId": 0,
                "minTemp": 18.0,
                "maxTemp": 21.5,
                "startHour": 7,
                "endHour": 22,
                "checkInterval": 5,
                "deviceHost": "device.local",
                "deviceScriptId": 3,
                "deviceScriptName": "Heating",
                "deviceUseTLS": False,
                "enableDebugWebsocket": True,
                "runOnBoot": True,
            }
        ),
        encoding="utf-8",
    )

    script_path = tmp_path / "switch.js"
    script_path.write_text("let x = 1;\n" * 100, encoding="utf-8")

    fake_session = FakeSession()
    monkeypatch.setattr(upload.requests, "Session", lambda: fake_session)

    upload.upload_code(
        host="device.local",
        code=script_path.read_text(encoding="utf-8"),
        script_id=3,
        chunk_size=50,
        script_name="Heating",
        run_on_boot=True,
        enable_debug=True,
    )

    methods = [call[1]["method"] for call in fake_session.posts]
    assert methods.count("Script.PutCode") > 1
    assert methods[:2] == ["Script.Stop", "Script.PutCode"]
    assert "Script.SetConfig" in methods
    assert "Sys.SetConfig" in methods
    assert methods[-1] == "Script.Start"

    out = capsys.readouterr().out
    assert "Uploaded script to device.local" in out


def test_tail_logs_formats(monkeypatch, capsys):
    messages = [
        json.dumps({"ts": 0, "level": 2, "data": "hello"}),
        json.dumps({"ts": 1, "level": 3, "data": "world"}),
    ]

    class DummyWS:
        def __init__(self, url, header=None, on_message=None, on_error=None, on_open=None):
            self.url = url
            self.header = header
            self._on_message = on_message
            self._on_open = on_open
            self._closed = False

        def run_forever(self, sslopt=None, **kwargs):
            if self._on_open:
                self._on_open(self)
            for message in messages:
                if self._on_message:
                    self._on_message(self, message)
                    if self._closed:
                        break

        def close(self):
            self._closed = True

    monkeypatch.setattr(logtail.websocket, "WebSocketApp", DummyWS)

    logtail.tail_logs(
        host="device.local",
        use_tls=False,
        username=None,
        password=None,
        lines=1,
        raw=False,
        skip_tls_verify=False,
    )

    out = capsys.readouterr().out
    assert "Connected to debug log" in out
    assert "[INF]" in out


def test_tail_logs_keyboard_interrupt(monkeypatch):
    class DummyWS:
        def __init__(self, *args, **kwargs):
            pass

        def run_forever(self, sslopt=None, **kwargs):
            raise KeyboardInterrupt

        def close(self):
            pass

    monkeypatch.setattr(logtail.websocket, "WebSocketApp", lambda *a, **k: DummyWS())

    try:
        logtail.tail_logs(
            host="device.local",
            use_tls=False,
            username=None,
            password=None,
            lines=None,
            raw=False,
            skip_tls_verify=False,
        )
    except KeyboardInterrupt:
        pass


def test_device_status(monkeypatch, capsys, tmp_path):
    monkeypatch.delenv("SHELLY_DEVICE_HOST", raising=False)
    config_path = tmp_path / "cfg.json"
    config_path.write_text(
        json.dumps({"deviceHost": "device.local", "deviceScriptId": 5}),
        encoding="utf-8",
    )

    class DummySession:
        def __init__(self):
            self.calls = []

        def post(self, url, json, timeout):
            self.calls.append(json["method"])
            if json["method"] == "Script.List":
                return FakeResponse({"scripts": [{"id": 5, "name": "MyScript", "enable": True}]})
            if json["method"] == "Script.GetStatus":
                return FakeResponse({"running": True})
            if json["method"] == "Script.GetCode":
                return FakeResponse({"data": "print('hello')"})
            return FakeResponse()

    monkeypatch.setattr(device_script, "build_session", lambda host, username=None, password=None: DummySession())
    monkeypatch.setattr(device_script, "load_config", lambda path: json.loads(config_path.read_text()))

    args = argparse.Namespace(
        config=config_path,
        host=None,
        script_id=None,
    )
    device_script.status_command(args)
    out = capsys.readouterr().out
    assert "Device: device.local" in out
    assert "MyScript" in out


def test_device_restart(monkeypatch, capsys, tmp_path):
    monkeypatch.delenv("SHELLY_DEVICE_HOST", raising=False)
    config_path = tmp_path / "cfg.json"
    config_path.write_text(json.dumps({"deviceHost": "h", "deviceScriptId": 2}), encoding="utf-8")

    class RestartSession(FakeSession):
        def post(self, url, json, timeout):
            self.posts.append(json["method"])
            return FakeResponse()

    session = RestartSession()
    monkeypatch.setattr(device_script, "build_session", lambda host, username=None, password=None: session)
    monkeypatch.setattr(device_script, "load_config", lambda path: json.loads(config_path.read_text()))

    args = argparse.Namespace(config=config_path, host=None, script_id=None)
    device_script.restart_command(args)
    assert session.posts[0] == "Script.Stop"
    assert session.posts[1] == "Script.Start"


def test_device_log_ping(monkeypatch, capsys, tmp_path):
    monkeypatch.delenv("SHELLY_DEVICE_HOST", raising=False)
    config_path = tmp_path / "cfg.json"
    config_path.write_text(json.dumps({"deviceHost": "h", "deviceScriptId": 2}), encoding="utf-8")

    class PingSession(FakeSession):
        def post(self, url, json, timeout):
            self.posts.append(json["method"])
            return FakeResponse()

    session = PingSession()
    monkeypatch.setattr(device_script, "build_session", lambda host, username=None, password=None: session)
    monkeypatch.setattr(device_script, "load_config", lambda path: json.loads(config_path.read_text()))

    args = argparse.Namespace(config=config_path, host=None, script_id=None)
    device_script.log_ping_command(args)
    assert session.posts[-1] == "Script.Eval"


def test_escape_js_handles_newlines():
    raw = 'line1\nline2\r\n"quote" \\'
    escaped = escape_js(raw)
    assert "\n" not in escaped
    assert "\\n" in escaped
    assert "\\r" in escaped
    assert escaped.endswith("\\\\")
