This is documentation for Shelly Technical Documentation **0.14**, which is no longer actively maintained.

For up-to-date documentation, see the **[latest version](/gen2/ComponentsAndServices/Smoke)** (1.0).

Version: 0.14

On this page

# Smoke

The Smoke component handles the monitoring of device's smoke sensors. Smoke components are identified with `smoke:<id>` in objects containing multiple component payloads.

The Smoke component uses `Smoke` as RPC namespace and implements the minimal component interface:

* [`Smoke.GetConfig`](#smokegetconfig-example) to obtain the component's [configuration](#configuration)
* [`Smoke.SetConfig`](#smokesetconfig-example) to update the component's [configuration](#configuration)
* [`Smoke.GetStatus`](#smokegetstatus-example) to obtain the component's [status](#status)
* [`Smoke.Mute`](#smokemute-example) to mute alarm of the associated smoke sensor

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the Smoke component instance |
| `config` | *object* | Configuration that the method takes |

*Find more about the config properties in [config section](#configuration)*

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the Smoke component instance |

*Find the Smoke.GetConfig response properties in [config section](#configuration)*

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the Smoke component instance |

*Find more about the status response properties in [status section](#status)*

This method mute alarm of the associated smoke sensor.

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the Smoke component instance |

To Get/Set the configuration of the Smoke component its `id` must be specified.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the Smoke component instance |
| `name` | *string or null* | Name of the Smoke instance. `name` length should not exceed 64 chars |

The status of the Smoke component represents the alarm and mute state of the associated smoke sensor. To obtain the status of the Smoke component its `id` must be specified.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the Smoke component instance |
| `alarm` | *boolean* | Alarm state |
| `mute` | *boolean* | Mute state |

There are two events related to the Smoke component that can trigger webhooks:

* `smoke.alarm` - produced when smoke alarm is triggered
* `smoke.alarm_off` - produced when smoke alarm goes off
* `smoke.alarm_test` - produced when alarm test is invoked

* Smoke.SetConfig HTTP GET Request
* Smoke.SetConfig Curl Request
* Smoke.SetConfig Mos Request

```
http://192.168.33.1/rpc/Smoke.SetConfig?id=0&config={"name":"Smoke0"}
```

```
curl -X POST -d '{"id":1,"method":"Smoke.SetConfig","params":{"id":0,"config":{"name":"Smoke0"}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Smoke.SetConfig '{"id":0,"config":{"name":"Smoke0"}}'
```

#### Response

* Smoke.SetConfig HTTP GET Response
* Smoke.SetConfig Curl Response
* Smoke.SetConfig Mos Response

```
{  
  "restart_required": false  
}
```

```
{  
  "id": 1,  
  "src": "shellyplussmoke-441793cc9d30",  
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

* Smoke.GetConfig HTTP GET Request
* Smoke.GetConfig Curl Request
* Smoke.GetConfig Mos Request

```
http://192.168.33.1/rpc/Smoke.GetConfig?id=0
```

```
curl -X POST -d '{"id":1,"method":"Smoke.GetConfig","params":{"id":0}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Smoke.GetConfig '{"id":0}'
```

#### Response

* Smoke.GetConfig HTTP GET Response
* Smoke.GetConfig Curl Response
* Smoke.GetConfig Mos Response

```
{  
  "id": 0,  
  "name": null  
}
```

```
{  
  "id": 1,  
  "src": "shellyplussmoke-441793cc9d30",  
  "params": {  
    "id": 0,  
    "name": null  
  }  
}
```

```
{  
  "id": 0,  
  "name": null  
}
```

* Smoke.GetStatus HTTP GET Request
* Smoke.GetStatus Curl Request
* Smoke.GetStatus Mos Request

```
http://192.168.33.1/rpc/Smoke.GetStatus?id=0
```

```
curl -X POST -d '{"id":1,"method":"Smoke.GetStatus","params":{"id":0}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Smoke.GetStatus '{"id":0}'
```

#### Response

* Smoke.GetStatus HTTP GET Response
* Smoke.GetStatus Curl Response
* Smoke.GetStatus Mos Response

```
{  
  "id": 0,  
  "alarm": true,  
  "mute": false  
}
```

```
{  
  "id": 1,  
  "src": "shellyplussmoke-441793cc9d30",  
  "params": {  
    "id": 0,  
    "alarm": true,  
    "mute": false  
  }  
}
```

```
{  
  "id": 0,  
  "alarm": true,  
  "mute": false  
}
```

* Smoke.Mute HTTP GET Request
* Smoke.Mute Curl Request
* Smoke.Mute Mos Request

```
http://192.168.33.1/rpc/Smoke.Mute?id=0
```

```
curl -X POST -d '{"id":1,"method":"Smoke.Mute","params":{"id":0}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Smoke.Mute '{"id":0}'
```

#### Response

* Smoke.Mute HTTP GET Response
* Smoke.Mute Curl Response
* Smoke.Mute Mos Response

```
null
```

```
{  
  "id": 1,  
  "src": "shellyplussmoke-441793cc9d30",  
  "params": null  
}
```

```
null
```

* [Methods](#methods)
  + [Smoke.SetConfig](#smokesetconfig)
  + [Smoke.GetConfig](#smokegetconfig)
  + [Smoke.GetStatus](#smokegetstatus)
  + [Smoke.Mute](#smokemute)
* [Configuration](#configuration)
* [Status](#status)
* [Webhook Events](#webhook-events)
* [Examples](#examples)
  + [Smoke.SetConfig example](#smokesetconfig-example)
  + [Smoke.GetConfig example](#smokegetconfig-example)
  + [Smoke.GetStatus example](#smokegetstatus-example)
  + [Smoke.Mute example](#smokemute-example)
