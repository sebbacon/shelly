This is documentation for Shelly Technical Documentation **0.14**, which is no longer actively maintained.

For up-to-date documentation, see the **[latest version](/gen2/ComponentsAndServices/DevicePower)** (1.0).

Version: 0.14

On this page

# DevicePower

The DevicePower component handles the monitoring of device's battery charge and is only available on battery-operated devices. DevicePower components are identified with `devicepower:<id>` in objects containing multiple component payloads.

The DevicePower component uses `DevicePower` as RPC namespace and implements the minimal component interface:

* [`DevicePower.SetConfig`](#devicepowersetconfig-example) to update the component's [configuration](#configuration)
* [`DevicePower.GetConfig`](#devicepowergetconfig-example) to obtain the component's [configuration](#configuration)
* [`DevicePower.GetStatus`](#devicepowergetstatus-example) to obtain the component's [status](#status)

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the DevicePower component instance |
| `config` | *object* | Empty object |

*Find more about the config properties in [config section](#configuration)*

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the DevicePower component instance |

*Find the DevicePower.GetConfig response properties in [config section](#configuration)*

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the DevicePower component instance |

The DevicePower component does not own any configuration properties.

The status of the DevicePower component contains information about the battery charge and the presence of an external power source, if such is supported. To obtain the status of the DevicePower component its `id` must be specified.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the DevicePower component instance |
| `battery` | *object* | Information about the battery charge   | Property | Type | Description | | --- | --- | --- | | `V` | *number or null* | Battery voltage in Volts (`null` if valid value could not be obtained) | | `percent` | *number or null* | Battery charge level in % (`null` if valid value could not be obtained) | |
| `external` | *object* | Information about the external power source (only available if external power source is supported) | `present` | *bool* | Whether external power source is connected |
| `errors` | *array of type string* | Whether external power source is connected |

* DevicePower.SetConfig HTTP GET Request
* DevicePower.SetConfig Curl Request
* DevicePower.SetConfig Mos Request

```
http://192.168.33.1/rpc/DevicePower.SetConfig?id=0&config={}
```

```
curl -X POST -d '{"id":1,"method":"DevicePower.SetConfig","params":{"id":0,"config":{}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call DevicePower.SetConfig '{"id":0,"config":{}}'
```

#### Response

* DevicePower.SetConfig HTTP GET Response
* DevicePower.SetConfig Curl Response
* DevicePower.SetConfig Mos Response

```
null
```

```
{  
  "id": 1,  
  "src": "shellyplusht-441793cc9d30",  
  "params": null  
}
```

```
null
```

* DevicePower.GetConfig HTTP GET Request
* DevicePower.GetConfig Curl Request
* DevicePower.GetConfig Mos Request

```
http://192.168.33.1/rpc/DevicePower.GetConfig?id=0
```

```
curl -X POST -d '{"id":1,"method":"DevicePower.GetConfig","params":{"id":0}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call DevicePower.GetConfig '{"id":0}'
```

#### Response

* DevicePower.GetConfig HTTP GET Response
* DevicePower.GetConfig Curl Response
* DevicePower.GetConfig Mos Response

```
null
```

```
{  
  "id": 1,  
  "src": "shellyplusht-441793cc9d30",  
  "params": null  
}
```

```
null
```

* DevicePower.GetStatus HTTP GET Request
* DevicePower.GetStatus Curl Request
* DevicePower.GetStatus Mos Request

```
http://192.168.33.1/rpc/DevicePower.GetStatus?id=0
```

```
curl -X POST -d '{"id":1,"method":"DevicePower.GetStatus","params":{"id":0}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call DevicePower.GetStatus '{"id":0}'
```

#### Response

* DevicePower.GetStatus HTTP GET Response
* DevicePower.GetStatus Curl Response
* DevicePower.GetStatus Mos Response

```
{  
  "id": 0,  
  "battery": {  
    "V": 4.87,  
    "percent": 50  
  },  
  "external": {  
    "present": false  
  }  
}
```

```
{  
  "id": 1,  
  "src": "shellyplusht-441793cc9d30",  
  "params": {  
    "id": 0,  
    "battery": {  
      "V": 4.87,  
      "percent": 50  
    },  
    "external": {  
      "present": false  
    }  
  }  
}
```

```
{  
  "id": 0,  
  "battery": {  
    "V": 4.87,  
    "percent": 50  
  },  
  "external": {  
    "present": false  
  }  
}
```

* [Methods](#methods)
  + [DevicePower.SetConfig](#devicepowersetconfig)
  + [DevicePower.GetConfig](#devicepowergetconfig)
  + [DevicePower.GetStatus](#devicepowergetstatus)
* [Configuration](#configuration)
* [Status](#status)
* [Examples](#examples)
  + [DevicePower.SetConfig example](#devicepowersetconfig-example)
  + [DevicePower.GetConfig example](#devicepowergetconfig-example)
  + [DevicePower.GetStatus example](#devicepowergetstatus-example)
