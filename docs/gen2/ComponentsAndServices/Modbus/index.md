Version: 1.0

On this page

# Modbus

The Modbus component provides Modbus-TCP communication protocol on tcp port 502 for supported Shelly devices.

The Modbus component uses `Modbus` as RPC namespace and implements the following methods:

* [`Modbus.GetConfig`](#modbusgetconfig-example) to obtain the component's [configuration](#configuration)
* [`Modbus.SetConfig`](#modbussetconfig-example) to update the component's [configuration](#configuration)
* [`Modbus.GetStatus`](#modbusgetstatus-example) to obtain the component's [status](#status)

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `config` | *object* | Configuration that the method takes |

*Find more about the config properties in [config section](#configuration)*

*Find the Modbus.GetConfig response properties in [config section](#configuration)*

*Find more about the status response properties in [status section](#status)*

The configuration of the Modbus component enables or disables the server.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `enable` | *boolean* | Set `true` to enable. |

The status of the Modbus component shows whether the server is successfully enabled.

| Property | Type | Description |
| --- | --- | --- |
| `enabled` | *boolean* | `true` if enabled, `false` if disabled. |

Every Shelly component that supports Modbus has its own set of registers, listed in its documentation:

* [`EM`](/gen2/ComponentsAndServices/EM/#modbus-registers)
* [`EMData`](/gen2/ComponentsAndServices/EMData/#modbus-registers)
* [`EM1`](/gen2/ComponentsAndServices/EM1/#modbus-registers)
* [`EM1Data`](/gen2/ComponentsAndServices/EM1Data/#modbus-registers)
* [`Switch`](/gen2/ComponentsAndServices/Switch/#modbus-registers)
* [`Input`](/gen2/ComponentsAndServices/Input/#modbus-registers)

Device info registers:

| Address | Type | Description |
| --- | --- | --- |
| 30000 | ASCII string | Device MAC (6 registers / 12 bytes) |
| 30006 | ASCII string | Device model (10 registers / 20 bytes zero padded) |
| 30016 | ASCII string | Device name (32 registers / 64 bytes zero padded) |

* Modbus.SetConfig HTTP GET Request
* Modbus.SetConfig Curl Request
* Modbus.SetConfig Mos Request

```
http://192.168.33.1/rpc/Modbus.SetConfig?config={"enable":true}
```

```
curl -X POST -d '{"id":1,"method":"Modbus.SetConfig","params":{"config":{"enable":true}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Modbus.SetConfig '{"config":{"enable":true}}'
```

#### Response

* Modbus.SetConfig HTTP GET Response
* Modbus.SetConfig Curl Response
* Modbus.SetConfig Mos Response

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

* Modbus.GetConfig HTTP GET Request
* Modbus.GetConfig Curl Request
* Modbus.GetConfig Mos Request

```
http://192.168.33.1/rpc/Modbus.GetConfig?
```

```
curl -X POST -d '{"id":1,"method":"Modbus.GetConfig","params":{}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Modbus.GetConfig '{}'
```

#### Response

* Modbus.GetConfig HTTP GET Response
* Modbus.GetConfig Curl Response
* Modbus.GetConfig Mos Response

```
{  
  "enable": true  
}
```

```
{  
  "id": 1,  
  "params": {  
    "enable": true  
  }  
}
```

```
{  
  "enable": true  
}
```

* Modbus.GetStatus HTTP GET Request
* Modbus.GetStatus Curl Request
* Modbus.GetStatus Mos Request

```
http://192.168.33.1/rpc/Modbus.GetStatus?
```

```
curl -X POST -d '{"id":1,"method":"Modbus.GetStatus","params":{}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Modbus.GetStatus '{}'
```

#### Response

* Modbus.GetStatus HTTP GET Response
* Modbus.GetStatus Curl Response
* Modbus.GetStatus Mos Response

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

Many tools can be used to send MODBUS TCP requests to and receive responses from Shelly devices. Some of them are:

This Python modbus client, as stated in it's documentation can `Read and write registers of Modbus devices`. [GitHub link](https://github.com/favalex/modbus-cli)

> *Example 1:*
>
> Reading timestamp of last update of EM component
>
> ```
> modbus -B mixed 192.168.2.48 i@1000/I  
> Parsed 0 registers definitions from 1 files  
> 1000: 1669379021 0x6380b3cd
> ```

> *Example 2:*
>
> Reading voltage on Phase A
>
> ```
> modbus -B mixed 192.168.2.48 i@1020/f  
> Parsed 0 registers definitions from 1 files  
> 1020: 232.2854461669922
> ```

* [Methods](#methods)
  + [Modbus.SetConfig](#modbussetconfig)
  + [Modbus.GetConfig](#modbusgetconfig)
  + [Modbus.GetStatus](#modbusgetstatus)
* [Configuration](#configuration)
* [Status](#status)
* [Registers](#registers)
  + [Modbus.SetConfig example](#modbussetconfig-example)
  + [Modbus.GetConfig example](#modbusgetconfig-example)
  + [Modbus.GetStatus example](#modbusgetstatus-example)
* [Useful Tools](#useful-tools)
  + [modbus\_cli](#modbus_cli)
