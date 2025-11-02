Version: 1.0

On this page

# BTHomeDevice

The `BTHomeDevice` component stands for an individual physical device identified by its MAC address. It uses `BTHomeDevice` as RPC namespace and has the following methods:

* [`BTHomeDevice.SetConfig`](#bthomedevicesetconfig) to update the component's [configuration](#configuration)
* [`BTHomeDevice.GetConfig`](#bthomedevicegetconfig) to obtain the component's [configuration](#configuration)
* [`BTHomeDevice.GetStatus`](#bthomedevicegetstatus) to obtain the component's [status](#status)
* [`BTHomeDevice.GetKnownObjects`](#bthomedevicegetknownobjects) get a list of the known object ids from the device's packets

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the component instance |
| `config` | *object* | Configuration that the method takes |

*Find more about the config properties in [config section](#configuration)*

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the component instance |

*Find the BTHomeDevice.GetConfig response properties in [config section](#configuration)*

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the component instance |

*Find more about the status response properties in [status section](#status)*

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the component instance. **Required** |

info

The `new_objects` event is triggered upon the discovery of a new sensor. See example event at [`new_objects`](#new_objects-example) example.

Attributes in the result:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the component instance |
| `objects` | *array of objects* | | Property | Type | Description | | --- | --- | --- | | `obj_id` | *number* | BTHome object id in decimal | | `idx` | *number* | BTHome object index | | `component` | *string or null* | Component key if the sensor is managed, otherwise `null` | |

The configuration of the BTHomeDevice component contains information about its MAC address, display name, id, and meta data. To Get/Set the configuration of the BTHomeDevice component its `id` must be specified.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the component instance |
| `name` | *string or null* | Name of the component instance |
| `addr` | *string* | MAC address of the physical device |
| `key` | *string or null* | AES encryption key as hexadecimal string for encrypted devices |
| `meta` | *object or null* | Stores the component's metadata |

The status of the BTHomeDevice component contains information about its id, signal strength received with the latest packet, battery percentage of the device, the last packet id and a timestamp for when the packet is received. To obtain the status of the BTHomeDevice component its `id` must be specified.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the component instance |
| `rssi` | *number or null* | Strength of the signal in dBms from the latest packet |
| `battery` | *number or null* | Device's battery percentage |
| `packet_id` | *number or null* | Id of the latest received packet |
| `last_update_ts` | *number* | Unix timestamp of the latest received packet |
| `errors` | *array of type string* | Component error conditions. May contain `key_missing_or_bad`, `decrypt_failed`, `parse_failed` and `unencrypted_data`. |

Available events from `BTHomeDevice` component that can trigger webhooks:

* `bthomedevice.single_push` - produced on single push event, supported for BTHomeDevice of type `button`.
* `bthomedevice.double_push` - produced on double push event, supported for BTHomeDevice of type `button`.
* `bthomedevice.triple_push` - produced on triple push event, supported for BTHomeDevice of type `button`.
* `bthomedevice.long_push` - produced on long push event, supported for BTHomeDevice of type `button`.
* `bthomedevice.long_double_push` - produced on long double push event, supported for BTHomeDevice of type `button`.
* `bthomedevice.long_triple_push` - produced on long triple push event, supported for BTHomeDevice of type `button`.
* `bthomedevice.rotate_left` - produced on rotate left event, supported for BTHomeDevice of type `dimmer`.
* `bthomedevice.rotate_right` - produced on rotate right event, supported for BTHomeDevice of type `dimmer`.

All events support attribute `idx` which is index of object type from which event is triggered.

This section describes notifications for events specific to the BTHomeDevice component. For general information please see
[this page](/gen2/General/Notifications).

Instances of the BTHomeDevice component can send notifications for the following events:

* `single_push`
* `double_push`
* `triple_push`
* `long_push`
* `long_double_push`
* `long_triple_push`
* `rotate_left`
* `rotate_right`

Example for notification for event:

```
{"component":"bthomedevice:202","id":202,"event":"single_push", "idx":1, "channel": 0, "ts":1731931521.19, "sensors":{"1":[{"id":203,"value":100,"last_updated_ts":1747989100}],"63":[{"id":200,"value":-56.0,"last_updated_ts":1747989096},{"id":201,"value":0.0,"last_updated_ts":1747989096},{"id":202,"value":43.1,"last_updated_ts":1747989096}],"96":[{"id":204,"value":0,"last_updated_ts":1747989100}]}}
```

Where `idx` is object type index from which event is triggered.

`sensors` contains statuses of [BTHomeSensor](/gen2/DynamicComponents/BTHome/BTHomeSensor) components of BTHomeDevice. When there are no sensors created value is `null`.

* BTHomeDevice.SetConfig HTTP GET Request
* BTHomeDevice.SetConfig Curl Request
* BTHomeDevice.SetConfig Mos Request

```
http://192.168.33.1/rpc/BTHomeDevice.SetConfig?id=200&config={"name":"Bathroom temperature"}
```

```
curl -X POST -d '{"id":1,"method":"BTHomeDevice.SetConfig","params":{"id":200,"config":{"name":"Bathroom temperature"}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call BTHomeDevice.SetConfig '{"id":200,"config":{"name":"Bathroom temperature"}}'
```

#### Response

* BTHomeDevice.SetConfig HTTP GET Response
* BTHomeDevice.SetConfig Curl Response
* BTHomeDevice.SetConfig Mos Response

```
{  
  "restart_required": false  
}
```

```
{  
  "id": 1,  
  "src": "shelly1pmminig3-84fce63fe000",  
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

* BTHomeDevice.GetConfig HTTP GET Request
* BTHomeDevice.GetConfig Curl Request
* BTHomeDevice.GetConfig Mos Request

```
http://192.168.33.1/rpc/BTHomeDevice.GetConfig?id=200
```

```
curl -X POST -d '{"id":1,"method":"BTHomeDevice.GetConfig","params":{"id":200}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call BTHomeDevice.GetConfig '{"id":200}'
```

#### Response

* BTHomeDevice.GetConfig HTTP GET Response
* BTHomeDevice.GetConfig Curl Response
* BTHomeDevice.GetConfig Mos Response

```
{  
  "id": 200,  
  "addr": "3c:2e:f5:71:d5:2a",  
  "name": "Bathroom temperature",  
  "key": null,  
  "meta": null  
}
```

```
{  
  "id": 1,  
  "src": "shelly1pmminig3-84fce63fe000",  
  "params": {  
    "id": 200,  
    "addr": "3c:2e:f5:71:d5:2a",  
    "name": "Bathroom temperature",  
    "key": null,  
    "meta": null  
  }  
}
```

```
{  
  "id": 200,  
  "addr": "3c:2e:f5:71:d5:2a",  
  "name": "Bathroom temperature",  
  "key": null,  
  "meta": null  
}
```

* BTHomeDevice.GetStatus HTTP GET Request
* BTHomeDevice.GetStatus Curl Request
* BTHomeDevice.GetStatus Mos Request

```
http://192.168.33.1/rpc/BTHomeDevice.GetStatus?id=200
```

```
curl -X POST -d '{"id":1,"method":"BTHomeDevice.GetStatus","params":{"id":200}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call BTHomeDevice.GetStatus '{"id":200}'
```

#### Response

* BTHomeDevice.GetStatus HTTP GET Response
* BTHomeDevice.GetStatus Curl Response
* BTHomeDevice.GetStatus Mos Response

```
{  
  "id": 200,  
  "rssi": -55,  
  "battery": 100,  
  "packet_id": 1,  
  "last_updated_ts": 1706593991.91  
}
```

```
{  
  "id": 1,  
  "src": "shelly1pmminig3-84fce63fe000",  
  "params": {  
    "id": 200,  
    "rssi": -55,  
    "battery": 100,  
    "packet_id": 1,  
    "last_updated_ts": 1706593991.91  
  }  
}
```

```
{  
  "id": 200,  
  "rssi": -55,  
  "battery": 100,  
  "packet_id": 1,  
  "last_updated_ts": 1706593991.91  
}
```

* BTHomeDevice.GetKnownObjects HTTP GET Request
* BTHomeDevice.GetKnownObjects Curl Request
* BTHomeDevice.GetKnownObjects Mos Request

```
http://192.168.33.1/rpc/BTHomeDevice.GetKnownObjects?id=200
```

```
curl -X POST -d '{"id":1,"method":"BTHomeDevice.GetKnownObjects","params":{"id":200}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call BTHomeDevice.GetKnownObjects '{"id":200}'
```

#### Response

* BTHomeDevice.GetKnownObjects HTTP GET Response
* BTHomeDevice.GetKnownObjects Curl Response
* BTHomeDevice.GetKnownObjects Mos Response

```
{  
  "id": 200,  
  "objects": [  
    {  
      "obj_id": 5,  
      "idx": 3,  
      "component": "bthomesensor:200"  
    }  
  ]  
}
```

```
{  
  "id": 1,  
  "src": "shelly1pmminig3-84fce63fe000",  
  "params": {  
    "id": 200,  
    "objects": [  
      {  
        "obj_id": 5,  
        "idx": 3,  
        "component": "bthomesensor:200"  
      }  
    ]  
  }  
}
```

```
{  
  "id": 200,  
  "objects": [  
    {  
      "obj_id": 5,  
      "idx": 3,  
      "component": "bthomesensor:200"  
    }  
  ]  
}
```

```
{  
  "component": "bthomedevice:200",  
  "id": 200,  
  "event": "new_objects",  
  "ts": 1706593991.91  
}
```

* [Methods](#methods)
  + [BTHomeDevice.SetConfig](#bthomedevicesetconfig)
  + [BTHomeDevice.GetConfig](#bthomedevicegetconfig)
  + [BTHomeDevice.GetStatus](#bthomedevicegetstatus)
  + [BTHomeDevice.GetKnownObjects](#bthomedevicegetknownobjects)
* [Configuration](#configuration)
* [Status](#status)
* [Webhook Events](#webhook-events)
* [Notifications](#notifications)
* [Examples](#examples)
  + [BTHomeDevice.SetConfig example](#bthomedevicesetconfig-example)
  + [BTHomeDevice.GetConfig example](#bthomedevicegetconfig-example)
  + [BTHomeDevice.GetStatus example](#bthomedevicegetstatus-example)
  + [BTHomeDevice.GetKnownObjects example](#bthomedevicegetknownobjects-example)
* [Events](#events)
  + [`new_objects` example](#new_objects-example)
