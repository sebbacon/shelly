// This script runs on a Shelly switch (a Shelly 1PM Mini Gen 3) which controls my central heating boiler
// It checks an H&T gen3 sensor via the cloud
// and turns the boiler on and off to ensure we're within min/max thresholds during waking hours

let config = {
  server: "__SHELLY_CLOUD_SERVER__",
  auth_key: "__SHELLY_CLOUD_AUTH_KEY__",
  sensorId: "__SHELLY_SENSOR_ID__",
  switchId: Number("__SHELLY_SWITCH_ID__"),
  minTemp: Number("__SHELLY_MIN_TEMP__"),
  maxTemp: Number("__SHELLY_MAX_TEMP__"),
  startHour: Number("__SHELLY_START_HOUR__"),
  endHour: Number("__SHELLY_END_HOUR__"),
  checkInterval: Number("__SHELLY_CHECK_INTERVAL__") // in minutes
};

function isWithinActiveHours() {
  let now = new Date();
  let hour = now.getHours();
  let isActive = hour >= config.startHour && hour < config.endHour;
  print("Current hour:", hour, "Active hours?", isActive);
  return isActive;
}

function handleResponse(result, code, body) {
  // log everything so we can see the real shape of the callback
  try {
    print("CALLBACK ARGS:", JSON.stringify({ result: result, code: code, body: body }));
  } catch (e) {
    print("CALLBACK ARGS (non-serialisable)", result, code, body, e);
  }

  // normalise where the response text lives
  let text = body || (result && (result.body || result.text)) || result;
  print("Raw response text:", text);

  try {
    let rpc;
    if (typeof text === "string") {
      try {
        rpc = JSON.parse(text);
      } catch (parseError) {
        print("Failed to parse cloud response", parseError);
        return;
      }
    } else {
      rpc = text;
    }
    if (!rpc) {
      print("Empty/invalid rpc");
      return;
    }

    // adapt to actual cloud payload shape
    print("rpc keys:", Object.keys(rpc));
    if (!rpc.isok && !rpc.success) {
      print("API reported failure:", JSON.stringify(rpc));
      return;
    }

    // try to find temperature in a couple of likely places
    let temp;
    if (rpc.data && rpc.data.device_status && rpc.data.device_status["temperature:0"]) {
      temp = rpc.data.device_status["temperature:0"].tC;
    } else if (rpc.device && rpc.device.temperature) {
      temp = rpc.device.temperature;
    } else if (rpc.temperature) {
      temp = rpc.temperature;
    }
    if (typeof temp === "undefined") {
      print("Temperature not found in response");
      return;
    }

    print("Got temp:", temp);

    let switchStatus = Shelly.getComponentStatus("switch:" + config.switchId);
    print("Got switch status:", JSON.stringify(switchStatus));
    let isOn = !!(switchStatus && switchStatus.output);

    let activeHours = isWithinActiveHours();

    if (!activeHours && isOn) {
      print("Outside active hours, turning switch OFF");
      Shelly.call("Switch.Set", { id: config.switchId, on: false });
      return;
    }

    if (temp <= config.minTemp && !isOn && activeHours) {
      print("Turning switch ON");
      Shelly.call("Switch.Set", { id: config.switchId, on: true });
    } else if (temp >= config.maxTemp && isOn) {
      print("Turning switch OFF");
      Shelly.call("Switch.Set", { id: config.switchId, on: false });
    }
  } catch (e) {
    print("Error processing response:", e);
  }
}

function checkTemperature() {
  print("Checking temperature via cloud API...");
  Shelly.call("HTTP.POST", {
    url: config.server + "/device/status",
    content_type: "application/x-www-form-urlencoded",
    body: "id=" + config.sensorId + "&auth_key=" + config.auth_key
  }, handleResponse);
}

print("Starting cloud-based temperature check...");
print("Config:", JSON.stringify(config));
checkTemperature();
Timer.set(config.checkInterval * 1000 * 60, true, checkTemperature);
