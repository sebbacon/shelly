Version: 1.0

On this page

# BTHomeSensor

The `BTHomeSensor` component stands for a single sensor/object from a [BTHomeDevice](/gen2/DynamicComponents/BTHome/BTHomeDevice). It uses `BTHomeSensor` as RPC namespace and has the following methods:

* [`BTHomeSensor.SetConfig`](#bthomesensorsetconfig) to update the component's [configuration](#configuration)
* [`BTHomeSensor.GetConfig`](#bthomesensorgetconfig) to obtain the component's [configuration](#configuration)
* [`BTHomeSensor.GetStatus`](#bthomesensorgetstatus) to obtain the component's [status](#status)

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the component instance |
| `config` | *object* | Configuration that the method takes |

*Find more about the config properties in [config section](#configuration)*

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the component instance |

*Find the BTHomeSensor.GetConfig response properties in [config section](#configuration)*

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the component instance |

*Find more about the status response properties in [status section](#status)*

The configuration of the BTHomeSensor component contains information about the device's mac address, display name, id, and meta data, object id and object index. To Get/Set the configuration of the BTHomeSensor component its `id` must be specified.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the component instance |
| `name` | *string or null* | Name of the component instance |
| `obj_id` | *number* | BTHome object id in decimal |
| `idx` | *number* | BTHome object index |
| `addr` | *string* | MAC address of the physical device (a [BTHomeDevice](/gen2/DynamicComponents/BTHome/BTHomeDevice) must be added first) |
| `meta` | *object or null* | Stores the component's metadata |

The status of the BTHomeSensor component contains information about its id, the sensor value and a timestamp for when the value is received. To obtain the status of the BTHomeSensor component its `id` must be specified.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the component instance |
| `value` | *number, string or boolean* | Latest sensor value |
| `last_update_ts` | *number* | Unix timestamp of the latest received value |

Available events from `BTHomeSensor` component that can trigger webhooks:

* `bthomesensor.value_change` - produced when the value changes, supported for BTHomeSensor of type `sensor`.
* `bthomesensor.state_change` - produced when the state changes, supported for BTHomeSensor of type `binary_sensor`.

info

The sensor type can be checked using [BTHome.GetObjectInfos](/gen2/DynamicComponents/BTHome/#bthomegetobjectinfos) method.

* BTHomeSensor.SetConfig HTTP GET Request
* BTHomeSensor.SetConfig Curl Request
* BTHomeSensor.SetConfig Mos Request

```
http://192.168.33.1/rpc/BTHomeSensor.SetConfig?id=200&config={"name":"Door status","obj_id":45}
```

```
curl -X POST -d '{"id":1,"method":"BTHomeSensor.SetConfig","params":{"id":200,"config":{"name":"Door status","obj_id":45}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call BTHomeSensor.SetConfig '{"id":200,"config":{"name":"Door status","obj_id":45}}'
```

#### Response

* BTHomeSensor.SetConfig HTTP GET Response
* BTHomeSensor.SetConfig Curl Response
* BTHomeSensor.SetConfig Mos Response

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

* BTHomeSensor.GetConfig HTTP GET Request
* BTHomeSensor.GetConfig Curl Request
* BTHomeSensor.GetConfig Mos Request

```
http://192.168.33.1/rpc/BTHomeSensor.GetConfig?id=200
```

```
curl -X POST -d '{"id":1,"method":"BTHomeSensor.GetConfig","params":{"id":200}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call BTHomeSensor.GetConfig '{"id":200}'
```

#### Response

* BTHomeSensor.GetConfig HTTP GET Response
* BTHomeSensor.GetConfig Curl Response
* BTHomeSensor.GetConfig Mos Response

```
{  
  "id": 200,  
  "addr": "3c:2e:f5:71:d5:2a",  
  "name": "Door status",  
  "meta": null,  
  "obj_id": 45,  
  "idx": 3  
}
```

```
{  
  "id": 1,  
  "src": "shelly1pmminig3-84fce63fe000",  
  "params": {  
    "id": 200,  
    "addr": "3c:2e:f5:71:d5:2a",  
    "name": "Door status",  
    "meta": null,  
    "obj_id": 45,  
    "idx": 3  
  }  
}
```

```
{  
  "id": 200,  
  "addr": "3c:2e:f5:71:d5:2a",  
  "name": "Door status",  
  "meta": null,  
  "obj_id": 45,  
  "idx": 3  
}
```

* BTHomeSensor.GetStatus HTTP GET Request
* BTHomeSensor.GetStatus Curl Request
* BTHomeSensor.GetStatus Mos Request

```
http://192.168.33.1/rpc/BTHomeSensor.GetStatus?id=200
```

```
curl -X POST -d '{"id":1,"method":"BTHomeSensor.GetStatus","params":{"id":200}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call BTHomeSensor.GetStatus '{"id":200}'
```

#### Response

* BTHomeSensor.GetStatus HTTP GET Response
* BTHomeSensor.GetStatus Curl Response
* BTHomeSensor.GetStatus Mos Response

```
{  
  "id": 200,  
  "value": false,  
  "last_updated_ts": 1706593991.91  
}
```

```
{  
  "id": 1,  
  "src": "shelly1pmminig3-84fce63fe000",  
  "params": {  
    "id": 200,  
    "value": false,  
    "last_updated_ts": 1706593991.91  
  }  
}
```

```
{  
  "id": 200,  
  "value": false,  
  "last_updated_ts": 1706593991.91  
}
```

* [BTHomeSensor.SetConfig](#bthomesensorsetconfig)
* [BTHomeSensor.GetConfig](#bthomesensorgetconfig)
* [BTHomeSensor.GetStatus](#bthomesensorgetstatus)
* [Configuration](#configuration)
* [Status](#status)
* [Webhook Events](#webhook-events)
* [Examples](#examples)
  + [BTHomeSensor.SetConfig example](#bthomesensorsetconfig-example)
  + [BTHomeSensor.GetConfig example](#bthomesensorgetconfig-example)
  + [BTHomeSensor.GetStatus example](#bthomesensorgetstatus-example)
