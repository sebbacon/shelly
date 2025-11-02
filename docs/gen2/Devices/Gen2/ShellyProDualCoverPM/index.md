Version: 1.0

On this page

# Shelly Pro Dual Cover PM

Shelly Pro Dual Cover PM provides control of 2 [covers](/gen2/ComponentsAndServices/Cover) (motorized garage doors, window blinds, roof skylights, etc.) with built-in power meters to instantaneously measure the power and consumed energy. Each cover may be controlled individually and supports the use of automatic timers, webhooks, and schedules.

The following components are available in Shelly Pro Dual Cover PM:

* [System](/gen2/ComponentsAndServices/Sys)
* [WiFi](/gen2/ComponentsAndServices/WiFi)
* [Ethernet](/gen2/ComponentsAndServices/Eth)
* [Bluetooth Low Energy](/gen2/ComponentsAndServices/BLE)
* [Cloud](/gen2/ComponentsAndServices/Cloud)
* [MQTT](/gen2/ComponentsAndServices/Mqtt)
* [Outbound Websocket](/gen2/ComponentsAndServices/Ws)
* 4 instances of [Input](/gen2/ComponentsAndServices/Input) (`input:0`, `input:1`, `input:2`, `input:3`)
* 2 instances of [Cover](/gen2/ComponentsAndServices/Cover) (`cover:0`, `cover:1`)
* Up to 10 instances of [Script](/gen2/ComponentsAndServices/Script)
* [UI](#ui)
* [Virtual components](/gen2/DynamicComponents/Virtual/)
* [BTHome components](/gen2/DynamicComponents/BTHome/)

The UI component handles the settings of a Pro Dual Cover PM device's screen.

The UI component does not own any status properties.

Example status object

```
{}
```

The configuration of the UI component allows you to set the idle screen brightness.

Properties:

* `idle_brightness`: number, brightness of the screen when idle in percents. Range of values: [`0`-`100`]

Example configuration object

```
{  
   "idle_brightness": 30  
}
```

* Ui.SetConfig Curl Request
* Ui.SetConfig Mos Request

```
curl -X POST -d '{"id":1, "method": "Ui.SetConfig", "params": {"config": { "idle_brightness":10}}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Ui.SetConfig '{"config": {"idle_brightness":10}}'
```

* [UI](#ui)
  + [Status](#status)
  + [Configuration](#configuration)
  + [UI.SetConfig example](#uisetconfig-example)
