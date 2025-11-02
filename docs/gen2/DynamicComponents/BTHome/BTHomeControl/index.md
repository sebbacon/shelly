Version: 1.0

On this page

# BTHomeControl

The `BTHomeControl` component maintains mapping between [Shelly BLU devices](/docs-ble) and outputs of Shelly WiFi device.

[`BTHomeControl.StartLearning`](#bthomecontrolstartlearning) with `input_id` parameter starts process of adding BLU device and maps its buttons to outputs like [Switch](/gen2/ComponentsAndServices/Switch), [Cover](/gen2/ComponentsAndServices/Cover) or [Light](/gen2/ComponentsAndServices/Light) components.
Other way of starting process is triggering 4 times desired [Input](/gen2/ComponentsAndServices/Input) which corresponds to Output.

During process of creating mapping Shelly WiFi device has following indication of outputs:

* 1 blink/movement - Learn mode is enabled.
* 2 times blink/movement - a BLU device has been added or it already exists and it is seen that it is in pair mode. Now it is possible to add or remove mapping by pressing button on BLU device.
* 3 times blink/movement - mapping has been successfully added.

There might be device specific sequence of pressing Input or indicating.

`BTHomeControl` component uses `BTHomeControl` as RPC namespace and has the following methods:

* [`BTHomeControl.List`](#bthomecontrollist) List added mappings
* [`BTHomeControl.DeleteAll`](#bthomecontroldeleteall) Delete one or all BTHomeControl components
* [`BTHomeControl.StartLearning`](#bthomecontrolstartlearning) Start process of adding mappings
* [`BTHomeControl.StopLearning`](#bthomecontrolstoplearning) Stop process of adding mappings
* [`BTHomeControl.GetStatus`](#bthomecontrolgetstatus) to obtain the component's [status](#status)

Devices which supports BTHomecontrol:

With [Switch](/gen2/ComponentsAndServices/Switch) component

* [Pro 1](/gen2/Devices/Gen2/ShellyPro1)
* [Pro 1 PM](/gen2/Devices/Gen2/ShellyPro1PM)
* [Pro 2](/gen2/Devices/Gen2/ShellyPro2)
* [Pro 2 PM](/gen2/Devices/Gen2/ShellyPro2PM)
* [Pro 3](/gen2/Devices/Gen2/ShellyPro3)
* [Pro 4 PM](/gen2/Devices/Gen2/ShellyPro4PM)
* [1L Gen3](/gen2/Devices/Gen3/Shelly1LG3)
* [2L Gen3](/gen2/Devices/Gen3/Shelly2LG3)
* [1 Gen3](/gen2/Devices/Gen3/Shelly1G3)
* [1 Gen4](/gen2/Devices/Gen4/Shelly1G4)
* [1 PM Gen3](/gen2/Devices/Gen3/Shelly1PMG3)
* [1 PM Gen4](/gen2/Devices/Gen4/Shelly1PMG4)
* [2 PM Gen3](/gen2/Devices/Gen3/Shelly2PMG3)
* [1 Mini Gen3](/gen2/Devices/Gen3/ShellyMini1G3)
* [1 Mini Gen4](/gen2/Devices/Gen4/ShellyMini1G4)
* [1 PM Mini Gen3](/gen2/Devices/Gen3/ShellyMini1PMG3)
* [1 PM Mini Gen4](/gen2/Devices/Gen4/ShellyMini1PMG4)
* [Ogemray 25A](/gen2/Devices/PoweredByShelly/Ogemray25A)

With [Cover](/gen2/ComponentsAndServices/Cover) component

* [Pro 2 PM](/gen2/Devices/Gen2/ShellyPro2PM)
* [Pro 4 PM](/gen2/Devices/Gen2/ShellyPro4PM)
* [Pro Dual Cover PM / ShutterPM](/gen2/Devices/Gen2/ShellyProDualCoverPM)
* [Shutter](/gen2/Devices/Gen3/ShellyShutter)
* [2 PM Gen3](/gen2/Devices/Gen3/Shelly2PMG3)

With [Light](/gen2/ComponentsAndServices/Light) component

* [Pro Dimmer 1 PM](/gen2/Devices/Gen2/ShellyProDimmer1PM)
* [Pro Dimmer 2 PM](/gen2/Devices/Gen2/ShellyProDimmer2PM)
* [Pro Dimmer 0/1-10V PM](/gen2/Devices/Gen2/ShellyProDimmer0110VPM)
* [Pro RGBWW PM](/gen2/Devices/Gen2/ShellyProRGBWWPM)
* [Dimmer Gen3](/gen2/Devices/Gen3/ShellyDimmerG3)
* [Dimmer 0/1-10V PM Gen3](/gen2/Devices/Gen3/ShellyDimmer0110VPMG3)
* [D Dimmer](/gen2/Devices/Gen3/ShellyDDimmerG3)

This method returns a list with mappings between BLU device buttons and device output.

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the component instance |

Attributes in the result:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the component instance |
| `output` | *string* | Output component key in the format `<type> <cid>` (for example, `cover:0`) |
| `inputs` | *array of objects* | Each entry is a object   | Property | Type | Description | | --- | --- | --- | | `bthomedevice` | *string* | [BTHomeDevice](/gen2/ComponentsAndServices/BTHomeDevice) component key in the format `<type> <cid>` (for example, `bthomedevice:200`). Contains one or more `ObjectID:idx`. | `obj_id` | *string* | [Object ID](/docs-ble/Devices/wall_us#bthome-sensor-data-objects) in decimal and index of button - `ObjectID:idx`. Contains one or more events. | `event` | *string* | Blu device [event](/gen2/DynamicComponents/BTHome/BTHomeDevice#notifications) which will be mapped | `action` | *string* | Action of Shelly WiFi device output. | |

| `offset` | *number* | Index of the first BTHomeDevice component key in inputs array |
| `total` | *number* | Total number of BTHomeDevice component keys in inputs array |

Possible values for `event`:

* `single_push`
* `double_push`
* `triple_push`
* `rotate_left`
* `rotate_right`
* `hold_press`

Note: for BLU Devices with channel support event will be `single_push@2` for channel 2.

Possible values for `action`:

* `close`, `open`, `cycle`, `step_up`, `step_down` For output of type [Cover](/gen2/ComponentsAndServices/Cover)
* `on`, `off`, `toggle` For output of type [Switch](/gen2/ComponentsAndServices/Switch)
* `dim_up`, `dim_down`, `toggle` For output of type [Light](/gen2/ComponentsAndServices/Light)

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `input_id` | *number* | Id of the Input component |

Starts process of adding mapping. If Bluetooth on Shelly WiFi device is disabled will be enabled. When mapping is added successfully, Bluetooth will stay enabled, otherwise will be disabled

Stops process of learning.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the component instance |

*Find more about the status response properties in [status section](#status)*

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the component instance |

When `id` is given `BTHomeControl` component with given `id` is removed. Without `id` all `BTHomeControl` components will be deleted.

The status of the BTHomeControl component contains information about learn progress when procedure of creating mapping between [Shelly BLU devices](/docs-ble) and outputs of Shelly WiFi device has been started. To obtain the status of the BTHomeDevice component its `id` must be specified.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the component instance |
| `learning` | *object* | Information about the learning progress, only presented when Learn procedure is started with [`BTHomeControl.StartLearning`](#bthomecontrolstartlearning) or by physical input, if applicable.   | Property | Type | Description | | --- | --- | --- | | `stage` | *string* | Current stage | | `err` | *string or null* | Error object containig info about any issues   | Property | Type | Description | | --- | --- | --- | | `code` | *number* | Code of error | | `msg` | *string or null* | Human readable message if applicable | | | `ts` | *number* | Unix timestamp (in UTC) | | `duration` | *number or null* | Duration (Timeout) of current stage | |

info

`learning.stage` could be one of following: `pairing`, `press`, `done`, `remove`, and `error`.

* `pairing` - when Shelly WiFi device is looking for BLU device
* `press` - after Shelly WiFi device found and added BLU device and it is ready to accept user press on button of BLU device
* `done` - when successfull mapping is created between Shelly WiFi device and BLU device
* `remove` - when mapping is removed
* `error` - when there is an error

info

| learning.err.code | learning.err.msg |
| --- | --- |
| 1 | Internal Error |
| 2 | Pairing timeout |
| 3 | Press timeout |
| 4 | Stopped by input |
| 5 | Stopped by RPC |
| 6 | Bluetooth is disabled |
| 7 | BLU device is not button type |
| 8 | No BLU devices found |
| any other | Unknown error |

* BTHomeControl.List HTTP GET Request
* BTHomeControl.List Curl Request
* BTHomeControl.List Mos Request

```
http://192.168.33.1/rpc/BTHomeControl.List?id=200
```

```
curl -X POST -d '{"id":1,"method":"BTHomeControl.List","params":{"id":200}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call BTHomeControl.List '{"id":200}'
```

#### Response

* BTHomeControl.List HTTP GET Response
* BTHomeControl.List Curl Response
* BTHomeControl.List Mos Response

```
{  
  "id": 200,  
  "output": "switch:0",  
  "inputs": [  
    {  
      "bthomedevice:200": {  
        "58:0": {  
          "single_push": {  
            "action": "on"  
          }  
        },  
        "58:1": {  
          "single_push": {  
            "action": "off"  
          }  
        }  
      }  
    },  
    {  
      "bthomedevice:201": {  
        "58:0": {  
          "single_push": {  
            "action": "toggle"  
          }  
        }  
      }  
    }  
  ],  
  "offset": 0,  
  "total": 2  
}
```

```
{  
  "id": 1,  
  "src": "shelly1pmg3-84fce73fe000",  
  "params": {  
    "id": 200,  
    "output": "switch:0",  
    "inputs": [  
      {  
        "bthomedevice:200": {  
          "58:0": {  
            "single_push": {  
              "action": "on"  
            }  
          },  
          "58:1": {  
            "single_push": {  
              "action": "off"  
            }  
          }  
        }  
      },  
      {  
        "bthomedevice:201": {  
          "58:0": {  
            "single_push": {  
              "action": "toggle"  
            }  
          }  
        }  
      }  
    ],  
    "offset": 0,  
    "total": 2  
  }  
}
```

```
{  
  "id": 200,  
  "output": "switch:0",  
  "inputs": [  
    {  
      "bthomedevice:200": {  
        "58:0": {  
          "single_push": {  
            "action": "on"  
          }  
        },  
        "58:1": {  
          "single_push": {  
            "action": "off"  
          }  
        }  
      }  
    },  
    {  
      "bthomedevice:201": {  
        "58:0": {  
          "single_push": {  
            "action": "toggle"  
          }  
        }  
      }  
    }  
  ],  
  "offset": 0,  
  "total": 2  
}
```

* BTHomeControl.StartLearning HTTP GET Request
* BTHomeControl.StartLearning Curl Request
* BTHomeControl.StartLearning Mos Request

```
http://192.168.33.1/rpc/BTHomeControl.StartLearning?input_id=2
```

```
curl -X POST -d '{"id":1,"method":"BTHomeControl.StartLearning","params":{"input_id":2}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call BTHomeControl.StartLearning '{"input_id":2}'
```

#### Response

* BTHomeControl.StartLearning HTTP GET Response
* BTHomeControl.StartLearning Curl Response
* BTHomeControl.StartLearning Mos Response

```
null
```

```
{  
  "id": 1,  
  "src": "shelly1pmg3-84fce73fe000",  
  "params": null  
}
```

```
null
```

* BTHomeControl.StopLearning HTTP GET Request
* BTHomeControl.StopLearning Curl Request
* BTHomeControl.StopLearning Mos Request

```
http://192.168.33.1/rpc/BTHomeControl.StopLearning
```

```
curl -X POST -d '{"id":1,"method":"BTHomeControl.StopLearning"}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call BTHomeControl.StopLearning
```

#### Response

* BTHomeControl.StopLearning HTTP GET Response
* BTHomeControl.StopLearning Curl Response
* BTHomeControl.StopLearning Mos Response

```
null
```

```
{  
  "id": 1,  
  "src": "shelly1pmg3-84fce73fe000",  
  "params": null  
}
```

```
null
```

* BTHomeControl.GetStatus HTTP GET Request
* BTHomeControl.GetStatus Curl Request
* BTHomeControl.GetStatus Mos Request

```
http://192.168.33.1/rpc/BTHomeControl.GetStatus?id=200
```

```
curl -X POST -d '{"id":1,"method":"BTHomeControl.GetStatus","params":{"id":200}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call BTHomeControl.GetStatus '{"id":200}'
```

#### Response

* BTHomeControl.GetStatus HTTP GET Response
* BTHomeControl.GetStatus Curl Response
* BTHomeControl.GetStatus Mos Response

```
{  
  "learning": {  
    "stage": "pairing",  
    "err": null,  
    "ts": 1751280234.92,  
    "duration": 60  
  }  
}
```

```
{  
  "id": 1,  
  "src": "shelly1pmg3-84fce73fe000",  
  "params": {  
    "learning": {  
      "stage": "pairing",  
      "err": null,  
      "ts": 1751280234.92,  
      "duration": 60  
    }  
  }  
}
```

```
{  
  "learning": {  
    "stage": "pairing",  
    "err": null,  
    "ts": 1751280234.92,  
    "duration": 60  
  }  
}
```

* BTHomeControl.DeleteAll HTTP GET Request
* BTHomeControl.DeleteAll Curl Request
* BTHomeControl.DeleteAll Mos Request

```
http://192.168.33.1/rpc/BTHomeControl.DeleteAll?id=200
```

```
curl -X POST -d '{"id":1,"method":"BTHomeControl.DeleteAll","params":{"id":200}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call BTHomeControl.DeleteAll '{"id":200}'
```

#### Response

* BTHomeControl.DeleteAll HTTP GET Response
* BTHomeControl.DeleteAll Curl Response
* BTHomeControl.DeleteAll Mos Response

```
null
```

```
{  
  "id": 1,  
  "src": "shelly1pmg3-84fce73fe000",  
  "params": null  
}
```

```
null
```

* [Methods](#methods)
  + [BTHomeControl.List](#bthomecontrollist)
  + [BTHomeControl.StartLearning](#bthomecontrolstartlearning)
  + [BTHomeControl.StopLearning](#bthomecontrolstoplearning)
  + [BTHomeControl.GetStatus](#bthomecontrolgetstatus)
  + [BTHomeControl.DeleteAll](#bthomecontroldeleteall)
* [Status](#status)
* [Examples](#examples)
  + [BTHomeControl.List example](#bthomecontrollist-example)
  + [BTHomeControl.StartLearning example](#bthomecontrolstartlearning-example)
  + [BTHomeControl.StopLearning example](#bthomecontrolstoplearning-example)
  + [BTHomeControl.GetStatus example](#bthomecontrolgetstatus-example)
  + [BTHomeControl.DeleteAll example](#bthomecontroldeleteall-example)
