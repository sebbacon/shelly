Version: 1.0

On this page

# Shelly PowerStrip

Shelly PowerStrip Gen4 is a four-channel device with a wide range of functionalities. The channels supports the use of automatic timers, webhooks, and schedules. The device has a built-in power meters to instantaneously measure the power consumed by each of the channels individually. In addition, the device features built-in LEDs indicating the power consumption for each of the channels and the status of the network connectivity.

The following components are available in Shelly PowerStrip Gen4:

* [System](/gen2/ComponentsAndServices/Sys)
* [WiFi](/gen2/ComponentsAndServices/WiFi)
* [Bluetooth Low Energy](/gen2/ComponentsAndServices/BLE)
* [Cloud](/gen2/ComponentsAndServices/Cloud)
* [MQTT](/gen2/ComponentsAndServices/Mqtt)
* [Outbound Websocket](/gen2/ComponentsAndServices/Ws)
* 4 instances of [Switch](/gen2/ComponentsAndServices/Switch) (`switch:0`, `switch:1`, `switch:2`, `switch:3`)
* [POWERSTRIP\_UI](#powerstrip_ui)
* [Virtual components](/gen2/DynamicComponents/Virtual/)
* [BTHome components](/gen2/DynamicComponents/BTHome/) (not available in Zigbee mode)
* Up to 10 instances of [Script](/gen2/ComponentsAndServices/Script)
* [Matter](/gen2/ComponentsAndServices/Matter)
* [Zigbee](/gen2/ComponentsAndServices/Zigbee)

Details on the supported Zigbee features and clusters can be found [here](/gen2/Integrations/Zigbee/DeviceFeatures).

The POWERSTRIP\_UI component handles the settings of a PowerStrip Gen4 device's LEDs.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `config` | *object* | Configuration that the method takes |

*Find more about the config properties in [config section](#configuration)*

*Find the POWERSTRIP\_UI.GetConfig response properties in [config section](#configuration)*

*Find more about the status response properties in [status section](#status)*

The configuration of the POWERSTRIP\_UI component allows you to set the color mode of the LEDs (power/switch/off). The color mode is valid for all 4 channels.

| Property | Type | Description |
| --- | --- | --- |
| `leds` | *object* | POWERSTRIP\_UI LED configuration | `mode` | *string* | LED indication mode   | Value | Description | | --- | --- | | `power` | LED indication according to the power consumption | | `switch` | LED indication according to the user-defined values for output state on/off | | `off` | disabled LED indication | |  
 `colors` | *object* | LED colors and brightness in RGB format   | Property | Type | Description | | --- | --- | --- | | `switch:0` | *object* | Switch component instance | `on` | *object* | LED colors for output state on   | Property | Type | Description | | --- | --- | --- | | `rgb` | *array of numbers or null* | Value for red, green and blue [0-100] | | `brightness` | *number* | Value for brightness [0-100] | |  `off` | *object* | LED colors for output state off   | Property | Type | Description | | --- | --- | --- | | `rgb` | *array of numbers or null* | Value for red, green and blue [0-100] | | `brightness` | *number* | Value for brightness [0-100] | | |
|  

| `power` | *object* | LED brightness for LED indication mode power   | Property | Type | Description | | --- | --- | --- | | `brightness` | *number* | Value for brightness [0-100] | |

  
 `night_mode` | *object* | LED brightness in night mode   | Property | Type | Description | | --- | --- | --- | | `enable` | *boolean* | Enable or disable night mode | | `brightness` | *number* | Value for brightness [0-100] | | `active_between` | *array of 2 elements of type string for start of the period and end of the period in format HH:MM* | Value for strings [00:00-23:59] | ||  

| `controls` | *object* | POWERSTRIP\_UI control configuration   | Property | Type | Description | | --- | --- | --- | | `switch:0` | *object* | Switch component instance | `in_mode` | *string* | Button mode   | Value | Description | | --- | --- | | `momentary` | Button switches on/off the relay | | `detached` | Button is detached from the relay | | |

| Property | Type | Description |
| --- | --- | --- |
| `switch:1` | *object* | Switch component instance | `in_mode` | *string* | Button mode   | Value | Description | | --- | --- | | `momentary` | Button switches on/off the relay | | `detached` | Button is detached from the relay | |

| Property | Type | Description |
| --- | --- | --- |
| `switch:2` | *object* | Switch component instance | `in_mode` | *string* | Button mode   | Value | Description | | --- | --- | | `momentary` | Button switches on/off the relay | | `detached` | Button is detached from the relay | |

| Property | Type | Description |
| --- | --- | --- |
| `switch:3` | *object* | Switch component instance | `in_mode` | *string* | Button mode   | Value | Description | | --- | --- | | `momentary` | Button switches on/off the relay | | `detached` | Button is detached from the relay | |

The POWERSTRIP\_UI component does not own any status properties.

* POWERSTRIP\_UI.GetStatus HTTP GET Request
* POWERSTRIP\_UI.GetStatus Curl Request
* POWERSTRIP\_UI.GetStatus Mos Request

```
http://192.168.33.1/rpc/POWERSTRIP_UI.GetStatus
```

```
curl -X POST -d '{"id":1,"method":"POWERSTRIP_UI.GetStatus"}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call POWERSTRIP_UI.GetStatus
```

#### Response

* POWERSTRIP\_UI.GetStatus HTTP GET Response
* POWERSTRIP\_UI.GetStatus Curl Response
* POWERSTRIP\_UI.GetStatus Mos Response

```
{}
```

```
{  
  "id": 1,  
  "params": {}  
}
```

```
{}
```

* POWERSTRIP\_UI.GetConfig HTTP GET Request
* POWERSTRIP\_UI.GetConfig Curl Request
* POWERSTRIP\_UI.GetConfig Mos Request

```
http://192.168.33.1/rpc/POWERSTRIP_UI.GetConfig
```

```
curl -X POST -d '{"id":1,"method":"POWERSTRIP_UI.GetConfig"}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call POWERSTRIP_UI.GetConfig
```

#### Response

* POWERSTRIP\_UI.GetConfig HTTP GET Response
* POWERSTRIP\_UI.GetConfig Curl Response
* POWERSTRIP\_UI.GetConfig Mos Response

```
{  
  "leds": {  
    "mode": "power",  
    "colors": {  
      "switch:0": {  
        "on": {  
          "rgb": [  
            0,  
            100,  
            0  
          ],  
          "brightness": 100  
        },  
        "off": {  
          "rgb": [  
            100,  
            0,  
            0  
          ],  
          "brightness": 100  
        }  
      },  
      "power": {  
        "brightness": 100  
      }  
    },  
    "night_mode": {  
      "enable": false,  
      "brightness": 10,  
      "active_between": [  
        "22:00",  
        "06:00"  
      ]  
    }  
  },  
  "controls": {  
    "switch:0": {  
      "in_mode": "momentary"  
    },  
    "switch:1": {  
      "in_mode": "momentary"  
    },  
    "switch:2": {  
      "in_mode": "momentary"  
    },  
    "switch:3": {  
      "in_mode": "momentary"  
    }  
  }  
}
```

```
{  
  "id": 1,  
  "params": {  
    "leds": {  
      "mode": "power",  
      "colors": {  
        "switch:0": {  
          "on": {  
            "rgb": [  
              0,  
              100,  
              0  
            ],  
            "brightness": 100  
          },  
          "off": {  
            "rgb": [  
              100,  
              0,  
              0  
            ],  
            "brightness": 100  
          }  
        },  
        "power": {  
          "brightness": 100  
        }  
      },  
      "night_mode": {  
        "enable": false,  
        "brightness": 10,  
        "active_between": [  
          "22:00",  
          "06:00"  
        ]  
      }  
    },  
    "controls": {  
      "switch:0": {  
        "in_mode": "momentary"  
      },  
      "switch:1": {  
        "in_mode": "momentary"  
      },  
      "switch:2": {  
        "in_mode": "momentary"  
      },  
      "switch:3": {  
        "in_mode": "momentary"  
      }  
    }  
  }  
}
```

```
{  
  "leds": {  
    "mode": "power",  
    "colors": {  
      "switch:0": {  
        "on": {  
          "rgb": [  
            0,  
            100,  
            0  
          ],  
          "brightness": 100  
        },  
        "off": {  
          "rgb": [  
            100,  
            0,  
            0  
          ],  
          "brightness": 100  
        }  
      },  
      "power": {  
        "brightness": 100  
      }  
    },  
    "night_mode": {  
      "enable": false,  
      "brightness": 10,  
      "active_between": [  
        "22:00",  
        "06:00"  
      ]  
    }  
  },  
  "controls": {  
    "switch:0": {  
      "in_mode": "momentary"  
    },  
    "switch:1": {  
      "in_mode": "momentary"  
    },  
    "switch:2": {  
      "in_mode": "momentary"  
    },  
    "switch:3": {  
      "in_mode": "momentary"  
    }  
  }  
}
```

* POWERSTRIP\_UI.SetConfig HTTP GET Request
* POWERSTRIP\_UI.SetConfig Curl Request
* POWERSTRIP\_UI.SetConfig Mos Request

```
http://192.168.33.1/rpc/POWERSTRIP_UI.SetConfig?config={"leds":{"mode":"switch","colors":{"switch:0":{"on":{"rgb":[100,100,0],"brightness":100},"off":{"rgb":[100,100,100],"brightness":100}},"power":{"brightness":100}},"night_mode":{"enable":true,"brightness":10,"active_between":["22:00","06:00"]}},"controls":{"switch:0":{"in_mode":"detached"}}}
```

```
curl -X POST -d '{"id":1,"method":"POWERSTRIP_UI.SetConfig","params":{"config":{"leds":{"mode":"switch","colors":{"switch:0":{"on":{"rgb":[100,100,0],"brightness":100},"off":{"rgb":[100,100,100],"brightness":100}},"power":{"brightness":100}},"night_mode":{"enable":true,"brightness":10,"active_between":["22:00","06:00"]}},"controls":{"switch:0":{"in_mode":"detached"}}}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call POWERSTRIP_UI.SetConfig '{"config":{"leds":{"mode":"switch","colors":{"switch:0":{"on":{"rgb":[100,100,0],"brightness":100},"off":{"rgb":[100,100,100],"brightness":100}},"power":{"brightness":100}},"night_mode":{"enable":true,"brightness":10,"active_between":["22:00","06:00"]}},"controls":{"switch:0":{"in_mode":"detached"}}}}'
```

#### Response

* POWERSTRIP\_UI.SetConfig HTTP GET Response
* POWERSTRIP\_UI.SetConfig Curl Response
* POWERSTRIP\_UI.SetConfig Mos Response

```
{  
  "restart_required": false  
}
```

```
{  
  "id": 1,  
  "params": {  
    "restart_required": false  
  }  
}
```

```
{  
  "restart_required": false  
}
```

* [POWERSTRIP\_UI](#powerstrip_ui)
* [Methods](#methods)
  + [POWERSTRIP\_UI.SetConfig](#powerstrip_uisetconfig)
  + [POWERSTRIP\_UI.GetConfig](#powerstrip_uigetconfig)
  + [POWERSTRIP\_UI.GetStatus](#powerstrip_uigetstatus)
  + [Configuration](#configuration)
  + [Status](#status)
* [Examples](#examples)
  + [POWERSTRIP\_UI.GetStatus example](#powerstrip_uigetstatus-example)
  + [POWERSTRIP\_UI.GetConfig example](#powerstrip_uigetconfig-example)
  + [POWERSTRIP\_UI.SetConfig example](#powerstrip_uisetconfig-example)
