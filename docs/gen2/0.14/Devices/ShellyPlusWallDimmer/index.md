This is documentation for Shelly Technical Documentation **0.14**, which is no longer actively maintained.

For up-to-date documentation, see the **[latest version](/gen2/)** (1.0).

Version: 0.14

On this page

# Shelly Plus WallDimmer

Shelly Plus WallDimmer is a device that can dim light. It has a touch slider and button to control the light.

The following components are available in Shelly PlusWallDimmer:

* [System](/gen2/0.14/ComponentsAndServices/Sys)
* [WiFi](/gen2/0.14/ComponentsAndServices/WiFi)
* [Bluetooth Low Energy](/gen2/0.14/ComponentsAndServices/BLE)
* [Cloud](/gen2/0.14/ComponentsAndServices/Cloud)
* [MQTT](/gen2/0.14/ComponentsAndServices/Mqtt)
* [Outbound Websocket](/gen2/0.14/ComponentsAndServices/Ws)
* [Light](/gen2/0.14/ComponentsAndServices/Light) (`light:0`)
* Up to 10 instances of [Script](/gen2/0.14/ComponentsAndServices/Script)
* [WD\_UI](#wd_ui)

The WD\_UI component handles the settings of a Plus WallDimmer device's LEDs.

The WD\_UI component does not own any status properties.

Example status object

```
{}
```

The configuration of the WD\_UI component allows you to confgure dimmer's LEDs behavior.

Properties:

* `sys_led_enable`: boolean, enable or disable system activity led
* `power_led`: string, led mode related to output state. Valid choises are [`on`, `off`, `match_output`, `inverted_output`]

info

* `on`: power led is always on
* `off`: power led is always off
* `match_output`: power led is on when dimmer is on
* `inverted_output`: power led is on when dimmer is off

Example configuration object

```
{  
   "sys_led_enable": true,  
   "power_led": "match_output"  
}
```

* WD\_UI.SetConfig Curl Request
* WD\_UI.SetConfig Mos Request

```
curl -X POST -d '{"id":1, "method": "WD_UI.SetConfig", "params": {"config": { "sys_led_enable":true, "power_led":"on"}}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call WD_UI.SetConfig '{"config": {"sys_led_enable":true, "power_led":"on"}}'
```

* [WD\_UI](#wd_ui)
  + [Status](#status)
  + [Configuration](#configuration)
  + [WD\_UI.SetConfig example](#wd_uisetconfig-example)
