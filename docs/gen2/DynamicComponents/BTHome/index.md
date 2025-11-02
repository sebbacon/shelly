Version: 1.0

On this page

# BTHome Components

caution

Available as preview since `1.3.0-beta1`. The API is subject to change.

note

Available only for Gen 2 Pro\*, Gen 3, Gen 4 in Matter mode.

`BTHome` components are a subset of [`dynamic components`](/gen2/DynamicComponents/) for managing Bluetooth devices that emit data in BTHome format.

[`Bluetooth`](/gen2/ComponentsAndServices/BLE) is required to be enabled. If it is not an error will be displayed in the component's status.

note

Prior to `1.5.0-beta1` `BTHome` functionality required also the [Bluetooth Observer](/gen2/ComponentsAndServices/BLE#observer) to be enabled. Since `1.5.0-beta1` this functionality is automatic.

note

From version `1.6.0` BTHomeSensor components of type button are no longer supported.

All previously added devices which contain BTHomeSensor with `obj_id=58` (Button) will be kept. They will send status updates which will be used by scripts.
Webhooks will be migrated to BTHomeDevice events e.g. `bthomesensor.single_push` => `bthomedevice.single_push` etc.

Any new added BTHomeDevice with button will not have BTHomeSensor button component. Events will come from BTHomeDevice.

The management is accomplished through RPC methods within the `BTHome` namespace:

* [`BTHome.GetConfig`](#bthomegetconfig) to obtain the component's [configuration](#configuration)
* [`BTHome.SetConfig`](#bthomesetconfig) to update the component's [configuration](#configuration)
* [`BTHome.GetStatus`](#bthomeadddevice) to obtain the component's [status](#status)
* [`BTHome.AddDevice`](#bthomeadddevice) to create new BTHomeDevice component
* [`BTHome.DeleteDevice`](#bthomedeletedevice) to remove existing BTHomeDevice component
* [`BTHome.AddSensor`](#bthomeaddsensor) to create new BTHomeSensor component (BTHomeDevice must be created first)
* [`BTHome.DeleteSensor`](#bthomedeletesensor) to remove existing BTHomeSensor component
* [`BTHome.StartDeviceDiscovery`](#bthomestartdevicediscovery) starts discovery process
* [`BTHome.GetObjectInfos`](#bthomegetobjectinfos) get static information for [`BTHomeSensor`](/gen2/DynamicComponents/BTHome/BTHomeSensor)

Available BTHome components:

* [BTHomeDevice](/gen2/DynamicComponents/BTHome/BTHomeDevice)
* [BTHomeSensor](/gen2/DynamicComponents/BTHome/BTHomeSensor)

Does not own configuration at the moment.

Does not own configuration at the moment.

*Find more about the status response properties in [status section](#status)*

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `config` | *object* | Configuration to be used for the new component. Find the config properties in the [config section](/gen2/DynamicComponents/BTHome/BTHomeDevice#configuration) |
| `id` | *number* | Id for the new component. Accepted range: `[200..299]`. **Optional**. If omitted, the first free ID will be used. If the desired ID is not available, an error will be returned. |

The result from calling this method is a JSON object, with the newly generated component key upon success, otherwise it will return an error.

Received attributes:

| Property | Type | Description |
| --- | --- | --- |
| `key` | *string* | Key of the newly created component. (in format `<type>:<cid>`, for example `bthomedevice:200`) |

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | The id of existing BTHomeDevice component **Required** |

The result from calling this method is null on success, otherwise it will return an error.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `config` | *object* | Configuration to be used for the new component. Find the config properties in the [config section](/gen2/DynamicComponents/BTHome/BTHomeSensor#configuration) |
| `id` | *number* | Id for the new component. Accepted range: `[200..299]`. **Optional**. If omitted, the first free ID will be used. If the desired ID is not available, an error will be returned. |

The result from calling this method is a JSON object, with the newly generated component key upon success, otherwise it will return an error.

Received attributes:

| Property | Type | Description |
| --- | --- | --- |
| `key` | *string* | Key of the newly created component. (in format `<type>:<cid>`, for example `bthomesensor:200`) |

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | The id of existing BTHomeSensor component **Required** |

The result from calling this method is null on success, otherwise it will return an error.

Starts active scan for discovery of BTHome devices

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `duration` | *number* | duration for the scan in seconds, default value is 30s |

info

During the scanning process, `device_discovered` events are emitted, providing information about the discovered device, see example at [`device_discovered`](#device_discovered-example) section. Upon completion of the scanning process, a `discovery_done` event is dispatched, see example at [`discovery_done`](#discovery_done-example).

The result from calling this method is null on success, otherwise it will return an error.

Retrieve info for BTHome objects
This method support the same paging mechanism as [`Shelly.GetComponents`](/gen2/ComponentsAndServices/Shelly#shellygetcomponents) method.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `obj_ids` | *array of numbers* | List of numeric BTHome object ids for which to retirive information **Required** |
| `offset` | *number* | Index of the component from which to start generating the result **Optional** |

The result from calling this method is null on success, otherwise it will return an error.

The BTHome component status provides details regarding the availability of a scanning process and errors.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `discovery` | *object* | Available only when scan process is in progress   | Property | Type | Description | | --- | --- | --- | | `started_at` | *number* | The initiation of the scanning process in UNIX timestamp | | `duration` | *number* | Duration of the scan process | |
| `errors` | *array of type string* | Component error conditions. May contain `bluetooth_disabled`. |

* BTHome.GetConfig HTTP GET Request
* BTHome.GetConfig Curl Request
* BTHome.GetConfig Mos Request

```
http://192.168.33.1/rpc/BTHome.GetConfig
```

```
curl -X POST -d '{"id":1,"method":"BTHome.GetConfig"}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call BTHome.GetConfig
```

#### Response

* BTHome.GetConfig HTTP GET Response
* BTHome.GetConfig Curl Response
* BTHome.GetConfig Mos Response

```
{}
```

```
{  
  "id": 1,  
  "src": "shelly1pmminig3-84fce63fe000",  
  "params": {}  
}
```

```
{}
```

* BTHome.SetConfig HTTP GET Request
* BTHome.SetConfig Curl Request
* BTHome.SetConfig Mos Request

```
http://192.168.33.1/rpc/BTHome.SetConfig
```

```
curl -X POST -d '{"id":1,"method":"BTHome.SetConfig"}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call BTHome.SetConfig
```

#### Response

* BTHome.SetConfig HTTP GET Response
* BTHome.SetConfig Curl Response
* BTHome.SetConfig Mos Response

```
null
```

```
{  
  "id": 1,  
  "src": "shelly1pmminig3-84fce63fe000",  
  "params": null  
}
```

```
null
```

* BTHome.GetStatus HTTP GET Request
* BTHome.GetStatus Curl Request
* BTHome.GetStatus Mos Request

```
http://192.168.33.1/rpc/BTHome.GetStatus
```

```
curl -X POST -d '{"id":1,"method":"BTHome.GetStatus"}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call BTHome.GetStatus
```

#### Response

* BTHome.GetStatus HTTP GET Response
* BTHome.GetStatus Curl Response
* BTHome.GetStatus Mos Response

```
{  
  "errors": [  
    "bluetooth_disabled"  
  ]  
}
```

```
{  
  "id": 1,  
  "src": "shelly1pmminig3-84fce63fe000",  
  "params": {  
    "errors": [  
      "bluetooth_disabled"  
    ]  
  }  
}
```

```
{  
  "errors": [  
    "bluetooth_disabled"  
  ]  
}
```

* BTHome.AddDevice HTTP GET Request
* BTHome.AddDevice Curl Request
* BTHome.AddDevice Mos Request

```
http://192.168.33.1/rpc/BTHome.AddDevice?config={"addr":"3c:2e:f5:71:d5:2a"}
```

```
curl -X POST -d '{"id":1,"method":"BTHome.AddDevice","params":{"config":{"addr":"3c:2e:f5:71:d5:2a"}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call BTHome.AddDevice '{"config":{"addr":"3c:2e:f5:71:d5:2a"}}'
```

#### Response

* BTHome.AddDevice HTTP GET Response
* BTHome.AddDevice Curl Response
* BTHome.AddDevice Mos Response

```
{  
  "added": "bthomedevice:201"  
}
```

```
{  
  "id": 1,  
  "src": "shelly1pmminig3-84fce63fe000",  
  "params": {  
    "added": "bthomedevice:201"  
  }  
}
```

```
{  
  "added": "bthomedevice:201"  
}
```

* BTHome.DeleteDevice HTTP GET Request
* BTHome.DeleteDevice Curl Request
* BTHome.DeleteDevice Mos Request

```
http://192.168.33.1/rpc/BTHome.DeleteDevice?id=200
```

```
curl -X POST -d '{"id":1,"method":"BTHome.DeleteDevice","params":{"id":200}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call BTHome.DeleteDevice '{"id":200}'
```

#### Response

* BTHome.DeleteDevice HTTP GET Response
* BTHome.DeleteDevice Curl Response
* BTHome.DeleteDevice Mos Response

```
null
```

```
{  
  "id": 1,  
  "src": "shelly1pmminig3-84fce63fe000",  
  "params": null  
}
```

```
null
```

* BTHome.AddSensor HTTP GET Request
* BTHome.AddSensor Curl Request
* BTHome.AddSensor Mos Request

```
http://192.168.33.1/rpc/BTHome.AddSensor?config={"addr":"3c:2e:f5:71:d5:2a","obj_id":2,"obj_idx":3}
```

```
curl -X POST -d '{"id":1,"method":"BTHome.AddSensor","params":{"config":{"addr":"3c:2e:f5:71:d5:2a","obj_id":2,"obj_idx":3}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call BTHome.AddSensor '{"config":{"addr":"3c:2e:f5:71:d5:2a","obj_id":2,"obj_idx":3}}'
```

#### Response

* BTHome.AddSensor HTTP GET Response
* BTHome.AddSensor Curl Response
* BTHome.AddSensor Mos Response

```
{  
  "added": "bthomesensor:200"  
}
```

```
{  
  "id": 1,  
  "src": "shelly1pmminig3-84fce63fe000",  
  "params": {  
    "added": "bthomesensor:200"  
  }  
}
```

```
{  
  "added": "bthomesensor:200"  
}
```

* BTHome.DeleteSensor HTTP GET Request
* BTHome.DeleteSensor Curl Request
* BTHome.DeleteSensor Mos Request

```
http://192.168.33.1/rpc/BTHome.DeleteSensor?id=200
```

```
curl -X POST -d '{"id":1,"method":"BTHome.DeleteSensor","params":{"id":200}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call BTHome.DeleteSensor '{"id":200}'
```

#### Response

* BTHome.DeleteSensor HTTP GET Response
* BTHome.DeleteSensor Curl Response
* BTHome.DeleteSensor Mos Response

```
null
```

```
{  
  "id": 1,  
  "src": "shelly1pmminig3-84fce63fe000",  
  "params": null  
}
```

```
null
```

* BTHome.StartDeviceDiscovery HTTP GET Request
* BTHome.StartDeviceDiscovery Curl Request
* BTHome.StartDeviceDiscovery Mos Request

```
http://192.168.33.1/rpc/BTHome.StartDeviceDiscovery?duration=25
```

```
curl -X POST -d '{"id":1,"method":"BTHome.StartDeviceDiscovery","params":{"duration":25}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call BTHome.StartDeviceDiscovery '{"duration":25}'
```

#### Response

* BTHome.StartDeviceDiscovery HTTP GET Response
* BTHome.StartDeviceDiscovery Curl Response
* BTHome.StartDeviceDiscovery Mos Response

```
null
```

```
{  
  "id": 1,  
  "src": "shelly1pmminig3-84fce63fe000",  
  "params": null  
}
```

```
null
```

* BTHome.GetObjectInfos HTTP GET Request
* BTHome.GetObjectInfos Curl Request
* BTHome.GetObjectInfos Mos Request

```
http://192.168.33.1/rpc/BTHome.GetObjectInfos?obj_ids=[2,3,4]
```

```
curl -X POST -d '{"id":1,"method":"BTHome.GetObjectInfos","params":{"obj_ids":[2,3,4]}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call BTHome.GetObjectInfos '{"obj_ids":[2,3,4]}'
```

#### Response

* BTHome.GetObjectInfos HTTP GET Response
* BTHome.GetObjectInfos Curl Response
* BTHome.GetObjectInfos Mos Response

```
{  
  "objects": [  
    {  
      "obj_id": 2,  
      "obj_name": "temperature",  
      "type": "sensor",  
      "unit": "° C"  
    },  
    {  
      "obj_id": 3,  
      "obj_name": "humidity",  
      "type": "sensor",  
      "unit": "%"  
    },  
    {  
      "obj_id": 4,  
      "obj_name": "pressure",  
      "type": "sensor",  
      "unit": "hPa"  
    }  
  ],  
  "offset": 0,  
  "count": 3,  
  "total": 3  
}
```

```
{  
  "id": 1,  
  "src": "shelly1pmminig3-84fce63fe000",  
  "params": {  
    "objects": [  
      {  
        "obj_id": 2,  
        "obj_name": "temperature",  
        "type": "sensor",  
        "unit": "° C"  
      },  
      {  
        "obj_id": 3,  
        "obj_name": "humidity",  
        "type": "sensor",  
        "unit": "%"  
      },  
      {  
        "obj_id": 4,  
        "obj_name": "pressure",  
        "type": "sensor",  
        "unit": "hPa"  
      }  
    ],  
    "offset": 0,  
    "count": 3,  
    "total": 3  
  }  
}
```

```
{  
  "objects": [  
    {  
      "obj_id": 2,  
      "obj_name": "temperature",  
      "type": "sensor",  
      "unit": "° C"  
    },  
    {  
      "obj_id": 3,  
      "obj_name": "humidity",  
      "type": "sensor",  
      "unit": "%"  
    },  
    {  
      "obj_id": 4,  
      "obj_name": "pressure",  
      "type": "sensor",  
      "unit": "hPa"  
    }  
  ],  
  "offset": 0,  
  "count": 3,  
  "total": 3  
}
```

```
{  
  "component": "bthome",  
  "event": "device_discovered",  
  "device": {  
    "addr": "3c:2e:f5:71:d5:2a",  
    "local_name": "SBBT-002C",  
    "rssi": -59,  
    "encrypted": false,  
    "shelly_mfdata": {  
      "flags": 25,  
      "model_id": 1,  
      "mac": "3c:2e:f5:71:d5:2a"  
    }  
  },  
  "ts": 1706593991.91  
}
```

```
{  
  "component": "bthome",  
  "event": "discovery_done",  
  "device_count": 1,  
  "ts": 1706593991.91  
}
```

* [Methods](#methods)
  + [BTHome.GetConfig](#bthomegetconfig)
  + [BTHome.SetConfig](#bthomesetconfig)
  + [BTHome.GetStatus](#bthomegetstatus)
  + [BTHome.AddDevice](#bthomeadddevice)
  + [BTHome.DeleteDevice](#bthomedeletedevice)
  + [BTHome.AddSensor](#bthomeaddsensor)
  + [BTHome.DeleteSensor](#bthomedeletesensor)
  + [BTHome.StartDeviceDiscovery](#bthomestartdevicediscovery)
  + [BTHome.GetObjectInfos](#bthomegetobjectinfos)
* [Status](#status)
* [Examples](#examples)
  + [BTHome.GetConfig example](#bthomegetconfig-example)
  + [BTHome.SetConfig example](#bthomesetconfig-example)
  + [BTHome.GetStatus example](#bthomegetstatus-example)
  + [BTHome.AddDevice example](#bthomeadddevice-example)
  + [BTHome.DeleteDevice example](#bthomedeletedevice-example)
  + [BTHome.AddSensor example](#bthomeaddsensor-example)
  + [BTHome.DeleteSensor example](#bthomedeletesensor-example)
  + [BTHome.StartDeviceDiscovery example](#bthomestartdevicediscovery-example)
  + [BTHome.GetObjectInfos example](#bthomegetobjectinfos-example)
* [Events](#events)
  + [`device_discovered` example](#device_discovered-example)
  + [`discovery_done` example](#discovery_done-example)
