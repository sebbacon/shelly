This is documentation for Shelly Technical Documentation **0.14**, which is no longer actively maintained.

For up-to-date documentation, see the **[latest version](/gen2/)** (1.0).

Version: 0.14

On this page

# Shelly Plus Plug UK

Shelly Plus Plug UK is a one-channel device with a wide range of functionalities. The channel supports the use of automatic timers, webhooks, and schedules. The device has a built-in power meter to instantaneously measure the power consumed by the channel. In addition, the device features built-in LEDs indicating the power consumption and the status of the network connectivity.

The following components are available in Shelly Plus Plug UK:

* [System](/gen2/0.14/ComponentsAndServices/Sys)
* [WiFi](/gen2/0.14/ComponentsAndServices/WiFi)
* [Bluetooth Low Energy](/gen2/0.14/ComponentsAndServices/BLE)
* [Cloud](/gen2/0.14/ComponentsAndServices/Cloud)
* [MQTT](/gen2/0.14/ComponentsAndServices/Mqtt)
* [Outbound Websocket](/gen2/0.14/ComponentsAndServices/Ws)
* [Switch](/gen2/0.14/ComponentsAndServices/Switch) (`switch:0`)
* Up to 10 instances of [Script](/gen2/0.14/ComponentsAndServices/Script)
* [PLUGUK\_UI](#pluguk_ui)

The PLUGUK\_UI component handles the settings of a Plus Plug UK device's LEDs.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `config` | *object* | Configuration that the method takes |

*Find more about the config properties in [config section](#configuration)*

*Find the PLUGUK\_UI.GetConfig response properties in [config section](#configuration)*

*Find more about the status response properties in [status section](#status)*

The configuration of the PLUGUK\_UI component allows you to set the color mode of the LEDs (power/switch/off).

| Property | Type | Description |
| --- | --- | --- |
| `leds` | *object* | PLUGUK\_UI LED configuration | `mode` | *string* | LED indication mode   | Value | Description | | --- | --- | | `power` | LED indication according to the power consumption | | `switch` | LED indication according to the user-defined values for output state on/off | | `off` | disabled LED indication | |  
 `colors` | *object* | LED colors and brightness in RGB format   | Property | Type | Description | | --- | --- | --- | | `switch:0` | *object* | Switch component instance | `on` | *object* | LED colors for output state on   | Property | Type | Description | | --- | --- | --- | | `rgb` | *array of numbers or null* | Value for red, green and blue [0-100] | | `brightness` | *number* | Value for brightness [0-100] | |  `off` | *object* | LED colors for output state off   | Property | Type | Description | | --- | --- | --- | | `rgb` | *array of numbers or null* | Value for red, green and blue [0-100] | | `brightness` | *number* | Value for brightness [0-100] | | |
|  

| `power` | *object* | LED brightness for LED indication mode power   | Property | Type | Description | | --- | --- | --- | | `brightness` | *number* | Value for brightness [0-100] | |

  
 `night_mode` | *object* | LED brightness in night mode   | Property | Type | Description | | --- | --- | --- | | `enable` | *boolean* | Enable or disable night mode | | `brightness` | *number* | Value for brightness [0-100] | | `active_between` | *array of 2 elements of type string for start of the period and end of the period in format HH:MM* | Value for strings [00:00-23:59] | ||  

| `controls` | *object* | PLUGUK\_UI control configuration   | Property | Type | Description | | --- | --- | --- | | `switch:0` | *object* | Switch component instance | `in_mode` | *string* | Button mode   | Value | Description | | --- | --- | | `momentary` | Button switches on/off the relay | | `detached` | Button is detached from the relay | | |

The PLUGUK\_UI component does not own any status properties.

* PLUGUK\_UI.GetStatus HTTP GET Request
* PLUGUK\_UI.GetStatus Curl Request
* PLUGUK\_UI.GetStatus Mos Request

```
http://192.168.33.1/rpc/PLUGUK_UI.GetStatus
```

```
curl -X POST -d '{"id":1,"method":"PLUGUK_UI.GetStatus"}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call PLUGUK_UI.GetStatus
```

#### Response

* PLUGUK\_UI.GetStatus HTTP GET Response
* PLUGUK\_UI.GetStatus Curl Response
* PLUGUK\_UI.GetStatus Mos Response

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

* PLUGUK\_UI.GetConfig HTTP GET Request
* PLUGUK\_UI.GetConfig Curl Request
* PLUGUK\_UI.GetConfig Mos Request

```
http://192.168.33.1/rpc/PLUGUK_UI.GetConfig
```

```
curl -X POST -d '{"id":1,"method":"PLUGUK_UI.GetConfig"}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call PLUGUK_UI.GetConfig
```

#### Response

* PLUGUK\_UI.GetConfig HTTP GET Response
* PLUGUK\_UI.GetConfig Curl Response
* PLUGUK\_UI.GetConfig Mos Response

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

* PLUGUK\_UI.SetConfig HTTP GET Request
* PLUGUK\_UI.SetConfig Curl Request
* PLUGUK\_UI.SetConfig Mos Request

```
http://192.168.33.1/rpc/PLUGUK_UI.SetConfig?config={"leds":{"mode":"switch","colors":{"switch:0":{"on":{"rgb":[100,100,0],"brightness":100},"off":{"rgb":[100,100,100],"brightness":100}},"power":{"brightness":100}},"night_mode":{"enable":true,"brightness":10,"active_between":["22:00","06:00"]}},"controls":{"switch:0":{"in_mode":"detached"}}}
```

```
curl -X POST -d '{"id":1,"method":"PLUGUK_UI.SetConfig","params":{"config":{"leds":{"mode":"switch","colors":{"switch:0":{"on":{"rgb":[100,100,0],"brightness":100},"off":{"rgb":[100,100,100],"brightness":100}},"power":{"brightness":100}},"night_mode":{"enable":true,"brightness":10,"active_between":["22:00","06:00"]}},"controls":{"switch:0":{"in_mode":"detached"}}}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call PLUGUK_UI.SetConfig '{"config":{"leds":{"mode":"switch","colors":{"switch:0":{"on":{"rgb":[100,100,0],"brightness":100},"off":{"rgb":[100,100,100],"brightness":100}},"power":{"brightness":100}},"night_mode":{"enable":true,"brightness":10,"active_between":["22:00","06:00"]}},"controls":{"switch:0":{"in_mode":"detached"}}}}'
```

#### Response

* PLUGUK\_UI.SetConfig HTTP GET Response
* PLUGUK\_UI.SetConfig Curl Response
* PLUGUK\_UI.SetConfig Mos Response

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

* [PLUGUK\_UI](#pluguk_ui)
* [Methods](#methods)
  + [PLUGUK\_UI.SetConfig](#pluguk_uisetconfig)
  + [PLUGUK\_UI.GetConfig](#pluguk_uigetconfig)
  + [PLUGUK\_UI.GetStatus](#pluguk_uigetstatus)
  + [Configuration](#configuration)
  + [Status](#status)
* [Examples](#examples)
  + [PLUGUK\_UI.GetStatus example](#pluguk_uigetstatus-example)
  + [PLUGUK\_UI.GetConfig example](#pluguk_uigetconfig-example)
  + [PLUGUK\_UI.SetConfig example](#pluguk_uisetconfig-example)
