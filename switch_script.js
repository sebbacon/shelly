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

function boilerIsOn() {
  return Shelly.getComponentStatus("switch:" + config.switchId).output;
}

function setBoiler(on) {
  print("Turning switch", on ? "ON" : "OFF");
  Shelly.call("Switch.Set", { id: config.switchId, on: on });
}

// Extract the sensor temperature from an HTTP.POST callback, throwing on anything unexpected.
// The cloud replies with {"isok": true, "data": {"device_status": {"temperature:0": {"tC": 19.7}}}}
function readTemperature(result, errorCode, errorMessage) {
  if (errorCode !== 0) {
    throw new Error("HTTP.POST failed: " + errorCode + " " + errorMessage);
  }
  if (result.code !== 200) {
    throw new Error("Cloud returned HTTP " + result.code + ": " + result.body);
  }
  let response = JSON.parse(result.body);
  if (!response.isok) {
    throw new Error("Cloud reported failure: " + result.body);
  }
  let temp = response.data.device_status["temperature:0"].tC;
  if (typeof temp !== "number") {
    throw new Error("No temperature in cloud response: " + result.body);
  }
  return temp;
}

function handleResponse(result, errorCode, errorMessage) {
  // An uncaught error aborts the whole script, which would leave the boiler stuck in its
  // current state, so this is the one place errors are caught: log loudly and wait for the next check
  try {
    let temp = readTemperature(result, errorCode, errorMessage);
    let isOn = boilerIsOn();
    print("Got temp:", temp, "Boiler on?", isOn);

    if (temp <= config.minTemp && !isOn) {
      setBoiler(true);
    } else if (temp >= config.maxTemp && isOn) {
      setBoiler(false);
    }
  } catch (e) {
    print("ERROR:", e);
  }
}

function checkTemperature() {
  // Enforced locally, so the boiler still goes off for the night when the cloud is unreachable
  if (!isWithinActiveHours()) {
    if (boilerIsOn()) {
      print("Outside active hours");
      setBoiler(false);
    }
    return;
  }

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
