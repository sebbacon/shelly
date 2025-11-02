This is documentation for Shelly Technical Documentation **0.14**, which is no longer actively maintained.

For up-to-date documentation, see the **[latest version](/gen2/ComponentsAndServices/Eth)** (1.0).

Version: 0.14

On this page

# Ethernet

The Ethernet component handles the ethernet interface of devices and uses `Eth` for RPC method namespace. It uses the key `eth` when enumerated in objects including multiple component payloads, like `Shelly.GetStatus`. Provides the minimal component interface:

* [`Eth.SetConfig`](#ethsetconfig-example) to update the component's [configuration](#configuration)
* [`Eth.GetConfig`](#ethgetconfig-example) to obtain the component's [configuration](#configuration)
* [`Eth.GetStatus`](#ethgetstatus-example) to obtain the component's [status](#status)

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `config` | *object* | Configuration that the method takes |

*Find more about the config properties in [config section](#configuration)*

*The Eth.GetConfig method does not own any request properties.Find the response properties in [config section](#configuration)*

*The Eth.GetStatus method does not own any request properties.Find the response properties in [status section](#status)*

The configuration of the Ethernet component shows the current settings of the ethernet connection.

| Property | Type | Description |
| --- | --- | --- |
| `enable` | *boolean* | True if the connection is enabled, false otherwise |
| `ipv4mode` | *string* | IPv4 mode. Range of values: `dhcp`, `static` |
| `ip` | *string or null* | IP in the network when `ipv4mode` is `static` |
| `netmask` | *string or null* | Netmask of the network when `ipv4mode` is `static` |
| `gw` | *string or null* | Gateway of the network when `ipv4mode` is `static` |
| `nameserver` | *string or null* | Nameserver to use when `ipv4mode` is `static` |

The status of the Ethernet component contains the IP address which can be used to access the device over ethernet.

| Property | Type | Description |
| --- | --- | --- |
| `ip` | *string or null* | IP of the device in the network |

* Eth.SetConfig HTTP GET Request
* Eth.SetConfig Curl Request
* Eth.SetConfig Mos Request

```
http://192.168.33.1/rpc/Eth.SetConfig?config={"enable":true}
```

```
curl -X POST -d '{"id":1,"method":"Eth.SetConfig","params":{"config":{"enable":true}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Eth.SetConfig '{"config":{"enable":true}}'
```

#### Response

* Eth.SetConfig HTTP GET Response
* Eth.SetConfig Curl Response
* Eth.SetConfig Mos Response

```
{  
  "restart_required": false  
}
```

```
{  
  "id": 1,  
  "src": "shellypro1-84cca87c1f90",  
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

* Eth.GetConfig HTTP GET Request
* Eth.GetConfig Curl Request
* Eth.GetConfig Mos Request

```
http://192.168.33.1/rpc/Eth.GetConfig
```

```
curl -X POST -d '{"id":1,"method":"Eth.GetConfig"}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Eth.GetConfig
```

#### Response

* Eth.GetConfig HTTP GET Response
* Eth.GetConfig Curl Response
* Eth.GetConfig Mos Response

```
{  
  "enable": true,  
  "ipv4mode": "dhcp",  
  "ip": null,  
  "netmask": null,  
  "gw": null,  
  "nameserver": null  
}
```

```
{  
  "id": 1,  
  "src": "shellypro1-84cca87c1f90",  
  "params": {  
    "enable": true,  
    "ipv4mode": "dhcp",  
    "ip": null,  
    "netmask": null,  
    "gw": null,  
    "nameserver": null  
  }  
}
```

```
{  
  "enable": true,  
  "ipv4mode": "dhcp",  
  "ip": null,  
  "netmask": null,  
  "gw": null,  
  "nameserver": null  
}
```

* Eth.GetStatus HTTP GET Request
* Eth.GetStatus Curl Request
* Eth.GetStatus Mos Request

```
http://192.168.33.1/rpc/Eth.GetStatus
```

```
curl -X POST -d '{"id":1,"method":"Eth.GetStatus"}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Eth.GetStatus
```

#### Response

* Eth.GetStatus HTTP GET Response
* Eth.GetStatus Curl Response
* Eth.GetStatus Mos Response

```
{  
  "ip": null  
}
```

```
{  
  "id": 1,  
  "src": "shellypro1-84cca87c1f90",  
  "params": {  
    "ip": null  
  }  
}
```

```
{  
  "ip": null  
}
```

* [Methods](#methods)
  + [Eth.SetConfig](#ethsetconfig)
  + [Eth.GetConfig](#ethgetconfig)
  + [Eth.GetStatus](#ethgetstatus)
* [Configuration](#configuration)
* [Status](#status)
* [Examples](#examples)
  + [Eth.SetConfig example](#ethsetconfig-example)
  + [Eth.GetConfig example](#ethgetconfig-example)
  + [Eth.GetStatus example](#ethgetstatus-example)
