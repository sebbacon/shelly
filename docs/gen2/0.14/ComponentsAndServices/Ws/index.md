This is documentation for Shelly Technical Documentation **0.14**, which is no longer actively maintained.

For up-to-date documentation, see the **[latest version](/gen2/ComponentsAndServices/Ws)** (1.0).

Version: 0.14

On this page

# Outbound Websocket

The Outbound Webscoket component makes it possible to configure a Gen2 Shelly device to establish and maintain an outbound websocket connection. An RPC channel is available over said connection, supporting all features of inbound WS and MQTT channels, along with unsolicited complete status notifications on connect. The Outbound Websocket component uses `ws` as RPC namespace and provides the methods:

* [`Ws.SetConfig`](#wifisetconfig-example) to update the component's [configuration](#configuration)
* [`Ws.GetConfig`](#wifigetconfig-example) to obtain the component's [configuration](#configuration)
* [`Ws.GetStatus`](#wifigetstatus-example) to obtain the component's [status](#status)

It uses the key `ws` when enumerated in objects including multiple component payloads, like `Shelly.GetStatus`.

| Property | Type | Description |
| --- | --- | --- |
| `config` | *object* | Configuration that the method takes |

*Find more about the config properties in [config section](#configuration)*

*Find the Ws.GetConfig response properties in [config section](#configuration)*

*Find the Ws.GetStatus response properties in [status section](#status)*

| Property | Type | Description |
| --- | --- | --- |
| `enable` | *boolean* | `true` if websocket outbound connection is enabled, `false` otherwise |
| `server` | *string* | Name of the server to which the device is connected. When prefixed with wss:// a TLS socket will be used |
| `ssl_ca` | *string* | Type of the TCP sockets   | Value | Description | | --- | --- | | `*` | TLS with disabled certificate validation | | `user_ca.pem` | TLS connection verified by the user-provided CA | | `ca.pem` | TLS connection verified by the built-in CA bundle | |

| Property | Type | Description |
| --- | --- | --- |
| `connected` | *boolean* | `true` if device is connected to a websocket outbound connection or `false` otherwise. |

* Ws.SetConfig HTTP GET Request
* Ws.SetConfig Curl Request
* Ws.SetConfig Mos Request

```
http://192.168.33.1/rpc/Ws.SetConfig?config={"ssl_ca":"*"}
```

```
curl -X POST -d '{"id":1,"method":"Ws.SetConfig","params":{"config":{"ssl_ca":"*"}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Ws.SetConfig '{"config":{"ssl_ca":"*"}}'
```

#### Response

* Ws.SetConfig HTTP GET Response
* Ws.SetConfig Curl Response
* Ws.SetConfig Mos Response

```
{  
  "restart_required": true  
}
```

```
{  
  "id": 1,  
  "src": "shellypro4pm-f008d1d8b8b8",  
  "params": {  
    "restart_required": true  
  }  
}
```

```
{  
  "restart_required": true  
}
```

* Ws.GetConfig HTTP GET Request
* Ws.GetConfig Curl Request
* Ws.GetConfig Mos Request

```
http://192.168.33.1/rpc/Ws.GetConfig
```

```
curl -X POST -d '{"id":1,"method":"Ws.GetConfig"}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Ws.GetConfig
```

#### Response

* Ws.GetConfig HTTP GET Response
* Ws.GetConfig Curl Response
* Ws.GetConfig Mos Response

```
{  
  "enable": false,  
  "server": null,  
  "ssl_ca": "*"  
}
```

```
{  
  "id": 1,  
  "src": "shellypro4pm-f008d1d8b8b8",  
  "params": {  
    "enable": false,  
    "server": null,  
    "ssl_ca": "*"  
  }  
}
```

```
{  
  "enable": false,  
  "server": null,  
  "ssl_ca": "*"  
}
```

* Ws.GetStatus HTTP GET Request
* Ws.GetStatus Curl Request
* Ws.GetStatus Mos Request

```
http://192.168.33.1/rpc/Ws.GetStatus
```

```
curl -X POST -d '{"id":1,"method":"Ws.GetStatus"}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Ws.GetStatus
```

#### Response

* Ws.GetStatus HTTP GET Response
* Ws.GetStatus Curl Response
* Ws.GetStatus Mos Response

```
{  
  "connected": false  
}
```

```
{  
  "id": 1,  
  "src": "shellypro4pm-f008d1d8b8b8",  
  "params": {  
    "connected": false  
  }  
}
```

```
{  
  "connected": false  
}
```

* [Methods](#methods)
  + [Ws.SetConfig](#wssetconfig)
  + [Ws.GetConfig](#wsgetconfig)
  + [Ws.GetStatus](#wsgetstatus)
* [Configuration](#configuration)
* [Status](#status)
* [Examples](#examples)
  + [Ws.SetConfig example](#wssetconfig-example)
  + [Ws.GetConfig example](#wsgetconfig-example)
  + [Ws.GetStatus example](#wsgetstatus-example)
