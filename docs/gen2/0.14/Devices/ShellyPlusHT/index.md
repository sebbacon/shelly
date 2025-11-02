This is documentation for Shelly Technical Documentation **0.14**, which is no longer actively maintained.

For up-to-date documentation, see the **[latest version](/gen2/)** (1.0).

Version: 0.14

On this page

# Shelly Plus H&T

Shelly Plus H&T is a battery-operated device with built-in temperature and humidity sensors.

The following components are available in Shelly Plus H&T:

* [System](/gen2/0.14/ComponentsAndServices/Sys)
* [WiFi](/gen2/0.14/ComponentsAndServices/WiFi)
* [Bluetooth Low Energy](/gen2/0.14/ComponentsAndServices/BLE)
* [Cloud](/gen2/0.14/ComponentsAndServices/Cloud)
* [MQTT](/gen2/0.14/ComponentsAndServices/Mqtt)
* [Outbound Websocket](/gen2/0.14/ComponentsAndServices/Ws)
* [Temperature](/gen2/0.14/ComponentsAndServices/Temperature)
* [Humidity](/gen2/0.14/ComponentsAndServices/Humidity)
* [DevicePower](/gen2/0.14/ComponentsAndServices/DevicePower)
* [HT\_UI](#ht_ui)

The HT\_UI component handles the settings of a Plus H&T device's screen.

The HT\_UI component does not own any status properties.

Example status object

```
{}
```

The configuration of the HT\_UI component allows to set the temperature unit (C/F).

Properties:

* `temperature_unit`: string, `C` or `F`

Example configuration object

```
{  
   "temperature_unit": "C"  
}
```

* HT\_UI.SetConfig Curl Request
* HT\_UI.SetConfig Mos Request

```
curl -X POST -d '{"id":1, "method": "HT_UI.SetConfig", "params": {"config": {"temperature_unit":"C"}}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call HT_UI.SetConfig '{"config": {"temperature_unit":"C"}}'
```

* [HT\_UI](#ht_ui)
  + [Status](#status)
  + [Configuration](#configuration)
  + [HT\_UI.SetConfig example](#ht_uisetconfig-example)
