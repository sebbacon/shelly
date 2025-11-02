Version: 1.0

On this page

# Shelly Plug US

Shelly Plug US Gen4 is a one-channel device with a wide range of functionalities. The channel supports the use of automatic timers, webhooks, and schedules. The device has a built-in power meter to instantaneously measure the power consumed by the channel as well as a built-in light sensor for illuminance reporting. In addition, the device features built-in LEDs indicating the power consumption and the status of the network connectivity.

The following components are available in Shelly Plug US Gen4:

* [System](/gen2/ComponentsAndServices/Sys)
* [WiFi](/gen2/ComponentsAndServices/WiFi)
* [Bluetooth Low Energy](/gen2/ComponentsAndServices/BLE)
* [Cloud](/gen2/ComponentsAndServices/Cloud)
* [MQTT](/gen2/ComponentsAndServices/Mqtt)
* [Outbound Websocket](/gen2/ComponentsAndServices/Ws)
* [Switch](/gen2/ComponentsAndServices/Switch) (`switch:0`)
* [Illuminance](/gen2/ComponentsAndServices/Illuminance) (`illuminance:0`)
* [PLUGS\_UI](#plugs_ui)
* [Virtual components](/gen2/DynamicComponents/Virtual/)
* [BTHome components](/gen2/DynamicComponents/BTHome/) (not available in Zigbee mode)
* Up to 10 instances of [Script](/gen2/ComponentsAndServices/Script)
* [Matter](/gen2/ComponentsAndServices/Matter)
* [Zigbee](/gen2/ComponentsAndServices/Zigbee)

Details on the supported Zigbee features and clusters can be found [here](/gen2/Integrations/Zigbee/DeviceFeatures).

The PLUGS\_UI component handles the settings of a Plug US Gen4 device's LEDs.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `config` | *object* | Configuration that the method takes |

*Find more about the config properties in [config section](#configuration)*

*Find the PLUGS\_UI.GetConfig response properties in [config section](#configuration)*

*Find more about the status response properties in [status section](#status)*

The configuration of the PLUGS\_UI component allows you to set the color mode of the LEDs (power/switch/off).

| Property | Type | Description |
| --- | --- | --- |
| `leds` | *object* | PLUGS\_UI LED configuration | `mode` | *string* | LED indication mode   | Value | Description | | --- | --- | | `power` | LED indication according to the power consumption | | `switch` | LED indication according to the user-defined values for output state on/off | | `off` | disabled LED indication | |  
 `colors` | *object* | LED colors and brightness in RGB format   | Property | Type | Description | | --- | --- | --- | | `switch:0` | *object* | Switch component instance | `on` | *object* | LED colors for output state on   | Property | Type | Description | | --- | --- | --- | | `rgb` | *array of numbers or null* | Value for red, green and blue [0-100] | | `brightness` | *number* | Value for brightness [0-100] | |  `off` | *object* | LED colors for output state off   | Property | Type | Description | | --- | --- | --- | | `rgb` | *array of numbers or null* | Value for red, green and blue [0-100] | | `brightness` | *number* | Value for brightness [0-100] | | |
|  

| `power` | *object* | LED brightness for LED indication mode power   | Property | Type | Description | | --- | --- | --- | | `brightness` | *number* | Value for brightness [0-100] | |

  
 `night_mode` | *object* | LED brightness in night mode   | Property | Type | Description | | --- | --- | --- | | `enable` | *boolean* | Enable or disable night mode | | `brightness` | *number* | Value for brightness [0-100] | | `active_between` | *array of 2 elements of type string for start of the period and end of the period in format HH:MM* | Value for strings [00:00-23:59] | ||  

| `controls` | *object* | PLUGS\_UI control configuration   | Property | Type | Description | | --- | --- | --- | | `switch:0` | *object* | Switch component instance | `in_mode` | *string* | Button mode   | Value | Description | | --- | --- | | `momentary` | Button switches on/off the relay | | `detached` | Button is detached from the relay | | |

The PLUGS\_UI component does not own any status properties.

* PLUGS\_UI.GetStatus HTTP GET Request
* PLUGS\_UI.GetStatus Curl Request
* PLUGS\_UI.GetStatus Mos Request

```
http://192.168.33.1/rpc/PLUGS_UI.GetStatus
```

```
curl -X POST -d '{"id":1,"method":"PLUGS_UI.GetStatus"}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call PLUGS_UI.GetStatus
```

#### Response

* PLUGS\_UI.GetStatus HTTP GET Response
* PLUGS\_UI.GetStatus Curl Response
* PLUGS\_UI.GetStatus Mos Response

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

* PLUGS\_UI.GetConfig HTTP GET Request
* PLUGS\_UI.GetConfig Curl Request
* PLUGS\_UI.GetConfig Mos Request

```
http://192.168.33.1/rpc/PLUGS_UI.GetConfig
```

```
curl -X POST -d '{"id":1,"method":"PLUGS_UI.GetConfig"}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call PLUGS_UI.GetConfig
```

#### Response

* PLUGS\_UI.GetConfig HTTP GET Response
* PLUGS\_UI.GetConfig Curl Response
* PLUGS\_UI.GetConfig Mos Response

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
    }  
  }  
}
```

* PLUGS\_UI.SetConfig HTTP GET Request
* PLUGS\_UI.SetConfig Curl Request
* PLUGS\_UI.SetConfig Mos Request

```
http://192.168.33.1/rpc/PLUGS_UI.SetConfig?config={"leds":{"mode":"switch","colors":{"switch:0":{"on":{"rgb":[100,100,0],"brightness":100},"off":{"rgb":[100,100,100],"brightness":100}},"power":{"brightness":100}},"night_mode":{"enable":true,"brightness":10,"active_between":["22:00","06:00"]}},"controls":{"switch:0":{"in_mode":"detached"}}}
```

```
curl -X POST -d '{"id":1,"method":"PLUGS_UI.SetConfig","params":{"config":{"leds":{"mode":"switch","colors":{"switch:0":{"on":{"rgb":[100,100,0],"brightness":100},"off":{"rgb":[100,100,100],"brightness":100}},"power":{"brightness":100}},"night_mode":{"enable":true,"brightness":10,"active_between":["22:00","06:00"]}},"controls":{"switch:0":{"in_mode":"detached"}}}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call PLUGS_UI.SetConfig '{"config":{"leds":{"mode":"switch","colors":{"switch:0":{"on":{"rgb":[100,100,0],"brightness":100},"off":{"rgb":[100,100,100],"brightness":100}},"power":{"brightness":100}},"night_mode":{"enable":true,"brightness":10,"active_between":["22:00","06:00"]}},"controls":{"switch:0":{"in_mode":"detached"}}}}'
```

#### Response

* PLUGS\_UI.SetConfig HTTP GET Response
* PLUGS\_UI.SetConfig Curl Response
* PLUGS\_UI.SetConfig Mos Response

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

* [PLUGS\_UI](#plugs_ui)
* [Methods](#methods)
  + [PLUGS\_UI.SetConfig](#plugs_uisetconfig)
  + [PLUGS\_UI.GetConfig](#plugs_uigetconfig)
  + [PLUGS\_UI.GetStatus](#plugs_uigetstatus)
  + [Configuration](#configuration)
  + [Status](#status)
* [Examples](#examples)
  + [PLUGS\_UI.GetStatus example](#plugs_uigetstatus-example)
  + [PLUGS\_UI.GetConfig example](#plugs_uigetconfig-example)
  + [PLUGS\_UI.SetConfig example](#plugs_uisetconfig-example)
