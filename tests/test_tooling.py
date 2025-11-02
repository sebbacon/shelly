import json

import tools.upload_switch_script as upload
import tools.tail_debug_logs as logtail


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

        def run_forever(self, sslopt=None):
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
