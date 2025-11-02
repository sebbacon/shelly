This is documentation for Shelly Technical Documentation **0.14**, which is no longer actively maintained.

For up-to-date documentation, see the **[latest version](/gen2/ComponentsAndServices/Cloud)** (1.0).

Version: 0.14

On this page

# Cloud

The cloud component is called `Cloud`. It handles cloud services of a device. The cloud component uses `cloud` as RPC namespace and provides the methods:

* [`Cloud.SetConfig`](#cloudsetconfig-example) to update the component's [configuration](#configuration)
* [`Cloud.GetConfig`](#cloudgetconfig-example) to obtain the component's [configuration](#configuration)
* [`Cloud.GetStatus`](#cloudgetstatus-example) to obtain the component's [status](#status)

It uses the key `cloud` when enumerated in objects including multiple component payloads, like `Shelly.GetStatus`.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `config` | *object* | Configuration that the method takes |

*Find more about the config properties in [config section](#configuration)*

*The Cloud.GetConfig method does not own any request properties.Find the response properties in [config section](#configuration)*

*The Cloud.GetStatus method does not own any request properties.Find the response properties in [status section](#status)*

The configuration of the Cloud component shows information about the connection to the cloud.

| Property | Type | Description |
| --- | --- | --- |
| `enable` | *boolean* | True if cloud connection is enabled, false otherwise |
| `server` | *string or null* | Name of the server to which the device is connected |

Through the status of the Cloud component it can be checked whether the device is connected to the cloud.

Attributes in the result:

| Property | Type | Description |
| --- | --- | --- |
| `connected` | *boolean* | True if the device is connected to the Shelly cloud, false otherwise |

* Cloud.SetConfig HTTP GET Request
* Cloud.SetConfig Curl Request
* Cloud.SetConfig Mos Request

```
http://192.168.33.1/rpc/Cloud.SetConfig?config={"enable":true}
```

```
curl -X POST -d '{"id":1,"method":"Cloud.SetConfig","params":{"config":{"enable":true}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Cloud.SetConfig '{"config":{"enable":true}}'
```

#### Response

* Cloud.SetConfig HTTP GET Response
* Cloud.SetConfig Curl Response
* Cloud.SetConfig Mos Response

```
{  
  "restart_required": false  
}
```

```
{  
  "id": 1,  
  "src": "shellyplus1pm-441793ce3f08",  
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

* Cloud.GetConfig HTTP GET Request
* Cloud.GetConfig Curl Request
* Cloud.GetConfig Mos Request

```
http://192.168.33.1/rpc/Cloud.GetConfig
```

```
curl -X POST -d '{"id":1,"method":"Cloud.GetConfig"}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Cloud.GetConfig
```

#### Response

* Cloud.GetConfig HTTP GET Response
* Cloud.GetConfig Curl Response
* Cloud.GetConfig Mos Response

```
{  
  "enable": false,  
  "server": "iot.shelly.cloud:6012/jrpc"  
}
```

```
{  
  "id": 1,  
  "src": "shellyplus1pm-441793ce3f08",  
  "params": {  
    "enable": false,  
    "server": "iot.shelly.cloud:6012/jrpc"  
  }  
}
```

```
{  
  "enable": false,  
  "server": "iot.shelly.cloud:6012/jrpc"  
}
```

* Cloud.GetStatus HTTP GET Request
* Cloud.GetStatus Curl Request
* Cloud.GetStatus Mos Request

```
http://192.168.33.1/rpc/Cloud.GetStatus
```

```
curl -X POST -d '{"id":1,"method":"Cloud.GetStatus"}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Cloud.GetStatus
```

#### Response

* Cloud.GetStatus HTTP GET Response
* Cloud.GetStatus Curl Response
* Cloud.GetStatus Mos Response

```
{  
  "connected": true  
}
```

```
{  
  "id": 1,  
  "src": "shellyplus1pm-441793ce3f08",  
  "params": {  
    "connected": true  
  }  
}
```

```
{  
  "connected": true  
}
```

* [Methods](#methods)
  + [Cloud.SetConfig](#cloudsetconfig)
  + [Cloud.GetConfig](#cloudgetconfig)
  + [Cloud.GetStatus](#cloudgetstatus)
* [Configuration](#configuration)
* [Status](#status)
* [Examples](#examples)
  + [Cloud.SetConfig example](#cloudsetconfig-example)
  + [Cloud.GetConfig example](#cloudgetconfig-example)
  + [Cloud.GetStatus example](#cloudgetstatus-example)
