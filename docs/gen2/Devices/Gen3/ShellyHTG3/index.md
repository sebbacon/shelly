Version: 1.0

On this page

# Shelly H&T

Shelly H&T Gen3 is a battery-operated device with built-in temperature and humidity sensors.

The following components are available in Shelly H&T Gen3:

* [System](/gen2/ComponentsAndServices/Sys)
* [WiFi](/gen2/ComponentsAndServices/WiFi)
* [Bluetooth Low Energy](/gen2/ComponentsAndServices/BLE)
* [Cloud](/gen2/ComponentsAndServices/Cloud)
* [MQTT](/gen2/ComponentsAndServices/Mqtt)
* [Outbound Websocket](/gen2/ComponentsAndServices/Ws)
* [Temperature](/gen2/ComponentsAndServices/Temperature)
* [Humidity](/gen2/ComponentsAndServices/Humidity)
* [DevicePower](/gen2/ComponentsAndServices/DevicePower)
* [HT\_UI](#ht_ui)

The HT\_UI component handles the settings of a H&T device's screen.

The HT\_UI component does not own any status properties.

Example status object

```
{}
```

The configuration of the HT\_UI component allows to set the temperature unit (C/F) and clock type.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `temperature_unit` | *string* | Unit of temperature `C` or `F` |
| `clock` | *string* | Clock type of time shown on screen `12`, `24`, `disabled` |

Example configuration object

```
{  
   "clock": "24",  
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
