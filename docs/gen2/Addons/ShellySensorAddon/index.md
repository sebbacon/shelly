Version: 1.0

On this page

# Shelly Sensor Add-On

SensorAddon is a Service (similar to Webhook and Schedule), which manages the exposure of add-on peripherals.
It uses SensorAddon as RPC namespace and provides the following methods:

* [`SensorAddon.AddPeripheral`](#sensoraddonaddperipheral-input-example) to add peripheral
* [`SensorAddon.RemovePeripheral`](#sensoraddonremoveperipheral-example) to remove peripheral
* [`SensorAddon.UpdatePeripheral`](#sensoraddonupdateperipheral-example) to update peripheral settings
* [`SensorAddon.GetPeripherals`](#sensoraddongetperipherals-example) to list all peripherals
* [`SensorAddon.OneWireScan`](#sensoraddononewirescan) to scan one wire bus

SensorAddon allows the client to link add-on peripherals to [Component](/gen2/General/ComponentConcept) instances, which in effect means that access to said peripherals is available through the standard Component interfaces: `<Component>.GetStatus()`, `<Component>.GetConfig()`, `<Component>.SetConfig()`.
Ids of Components linked to add-on peripherals start from **100** and are limited to **199**. Ids range `[0..99]` is reserved for Components linked to "internal" peripherals.
Below is a list of supported add-on peripherals and the `Component` types they can be linked to:

| Peripheral type | Component type |
| --- | --- |
| ds18b20 | [temperature](/gen2/ComponentsAndServices/Temperature) |
| dht22 | [temperature](/gen2/ComponentsAndServices/Temperature), [humidity](/gen2/ComponentsAndServices/Humidity) |
| digital\_in | [input](/gen2/ComponentsAndServices/Input) |
| analog\_in | [input](/gen2/ComponentsAndServices/Input) |
| voltmeter | [voltmeter](/gen2/ComponentsAndServices/Voltmeter) |

Changes in peripheral<->component links made with `SensorAddon.AddPeripheral`, `SensorAddon.RemovePeripheral`, `SensorAddon.UpdatePeripheral` bond the firmware to spawn/destroy Component instances and therefore require reboot to apply.

Devices that support Shelly Sensor Addon

* [Plus1](/gen2/Devices/Gen2/ShellyPlus1)
* [Plus1PM](/gen2/Devices/Gen2/ShellyPlus1PM)
* [Plus2PM](/gen2/Devices/Gen2/ShellyPlus2PM)
* [PlusI4/PlusI4DC](/gen2/Devices/Gen2/ShellyPlusI4)
* [Plus10V](/gen2/Devices/Gen2/ShellyPlus10V)
* [PlusRGBWPM](/gen2/Devices/Gen2/ShellyPlusRGBWPM)
* [Dimmer0110VPMG3](/gen2/Devices/Gen3/ShellyDimmer0110VPMG3)
* [Shelly1G3](/gen2/Devices/Gen3/Shelly1G3)
* [Shelly1PMG3](/gen2/Devices/Gen3/Shelly1PMG3)
* [Shelly2PMG3](/gen2/Devices/Gen3/Shelly2PMG3)
* [ShellyI4G3](/gen2/Devices/Gen3/ShellyI4G3)

Addon board can be enabled or disabled by setting `device.addon_type` parameter in [Sys](/gen2/ComponentsAndServices/Sys#configuration) config. To enable **Shelly Sensor Addon**, `addon_type` must be set to `"sensor"`. When Addon is enabled, device must be restarted and all related API will be accessible. To disable **Shelly Sensor Addon**, parameter `device.addon_type` must be set to `null`.

`SensorAddon.AddPeripheral` links an add-on peripheral to a `Component` instance.

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `type` | *string* | Peripheral type |
| `attrs` | *object* | Attributes that the method takes |

*Find more about the attrs properties in [AddPeripheral attributes section](#addperipheral-attributes)*

List of JSON objects, where the object key designates the `Component` key (in format `<type>:<id>`, e.g. `temperature:100`) to which the peripheral is linked.

`SensorAddon.GetPeripherals` returns the configured links between add-on peripherals and `Components`.

This method takes no parameters.

List of JSON objects, one for each supported peripheral, where the object key designates the peripheral type (`[ds18b20, dht22, digital_in, analog_in]`). The object body contains a nested list of JSON objects, where the object key designates the `Component` keys (in format `<type>:<id>`, e.g. `temperature:100`) to which the peripheral is linked. The object body may contain additional attributes depending on the peripheral type.

| Property | Type | Description |
| --- | --- | --- |
| `component` | *string* | Linked `Component` key (in format `<type>:<cid>`, e.g. `temperature:100`) |

The result from this method is `null` on success otherwise will return error information.

`SensorAddon.UpdatePeripheral` serves to reconfigure peripheral-component links or reassign peripheral-specific properties.
Currently only `ds18b20` peripheral has updateable attributes.

| Property | Type | Description |
| --- | --- | --- |
| `component` | *string* | Linked `Component` key (in format `<type>:<cid>`, e.g. `temperature:100`) |
| `attrs` | *object* | Attributes that the method takes |

*Find more about the attrs properties in [UpdatePeripheral attributes section](#updateperipheral-attributes)*

The result from this method is `null` on success otherwise will return error information.

`SensorAddon.OneWireScan` returns a list of discovered `OneWire` devices.
This method returns an error if a `dht22` peripheral is currently in use, as `dht22` occupies the same GPIOs used for OneWire.
For now the only supported OneWire peripheral type is `ds18b20`.

This method takes no parameters.

Attributes in the result:

| Property | Type | Description |
| --- | --- | --- |
| `devices` | *array of objects* | List of all discovered devices on the bus   | Property | Type | Description | | --- | --- | --- | | `type` | *string* | Device type. `"ds18b20"` or `"unknown"` if not supported | | `addr` | *string* | Address of device | | `component` | *string* | Linked `Component` key (in format `<type>:<cid>`, e.g. `temperature:100`) if added, `null` otherwise | |

Some peripherals require additional configuration attributes like one wire device address. For every SensorAddon peripheral, component `cid` can be predefined or will be taken first available.

| Property | Type | Description |
| --- | --- | --- |
| `cid` | *number* | Id of component. **(optional)** |
| `addr` | *string* | Address of DS18B20 sensor. **(required for DS18B20 sensor)** |

| Property | Type | Description |
| --- | --- | --- |
| `addr` | *string* | Address of DS18B20 sensor. **(required for DS18B20 sensor)** |

* Sys.SetConfig HTTP GET Request
* Sys.SetConfig Curl Request
* Sys.SetConfig Mos Request

```
http://192.168.33.1/rpc/Sys.SetConfig?config={"device":{"addon_type":"sensor"}}
```

```
curl -X POST -d '{"id":1,"method":"Sys.SetConfig","params":{"config":{"device":{"addon_type":"sensor"}}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Sys.SetConfig '{"config":{"device":{"addon_type":"sensor"}}}'
```

* Sys.SetConfig HTTP GET Request
* Sys.SetConfig Curl Request
* Sys.SetConfig Mos Request

```
http://192.168.33.1/rpc/Sys.SetConfig?config={"device":{"addon_type":null}}
```

```
curl -X POST -d '{"id":1,"method":"Sys.SetConfig","params":{"config":{"device":{"addon_type":null}}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Sys.SetConfig '{"config":{"device":{"addon_type":null}}}'
```

* SensorAddon.AddPeripheral HTTP GET Request
* SensorAddon.AddPeripheral Curl Request
* SensorAddon.AddPeripheral Mos Request

```
http://192.168.33.1/rpc/SensorAddon.AddPeripheral?type="digital_in"&attrs={"cid":100}
```

```
curl -X POST -d '{"id":1,"method":"SensorAddon.AddPeripheral","params":{"type":"digital_in","attrs":{"cid":100}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call SensorAddon.AddPeripheral '{"type":"digital_in","attrs":{"cid":100}}'
```

#### Response

* SensorAddon.AddPeripheral HTTP GET Response
* SensorAddon.AddPeripheral Curl Response
* SensorAddon.AddPeripheral Mos Response

```
{  
  "input:100": {}  
}
```

```
{  
  "id": 1,  
  "params": {  
    "input:100": {}  
  }  
}
```

```
{  
  "input:100": {}  
}
```

* SensorAddon.AddPeripheral HTTP GET Request
* SensorAddon.AddPeripheral Curl Request
* SensorAddon.AddPeripheral Mos Request

```
http://192.168.33.1/rpc/SensorAddon.AddPeripheral?type="analog_in"
```

```
curl -X POST -d '{"id":1,"method":"SensorAddon.AddPeripheral","params":{"type":"analog_in"}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call SensorAddon.AddPeripheral '{"type":"analog_in"}'
```

#### Response

* SensorAddon.AddPeripheral HTTP GET Response
* SensorAddon.AddPeripheral Curl Response
* SensorAddon.AddPeripheral Mos Response

```
{  
  "input:100": {}  
}
```

```
{  
  "id": 1,  
  "params": {  
    "input:100": {}  
  }  
}
```

```
{  
  "input:100": {}  
}
```

* SensorAddon.AddPeripheral HTTP GET Request
* SensorAddon.AddPeripheral Curl Request
* SensorAddon.AddPeripheral Mos Request

```
http://192.168.33.1/rpc/SensorAddon.AddPeripheral?type="ds18b20"&attrs={"cid":101,"addr":"11:22:33:44:55:66:77:88"}
```

```
curl -X POST -d '{"id":1,"method":"SensorAddon.AddPeripheral","params":{"type":"ds18b20","attrs":{"cid":101,"addr":"11:22:33:44:55:66:77:88"}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call SensorAddon.AddPeripheral '{"type":"ds18b20","attrs":{"cid":101,"addr":"11:22:33:44:55:66:77:88"}}'
```

#### Response

* SensorAddon.AddPeripheral HTTP GET Response
* SensorAddon.AddPeripheral Curl Response
* SensorAddon.AddPeripheral Mos Response

```
{  
  "temperature:101": {}  
}
```

```
{  
  "id": 1,  
  "params": {  
    "temperature:101": {}  
  }  
}
```

```
{  
  "temperature:101": {}  
}
```

* SensorAddon.AddPeripheral HTTP GET Request
* SensorAddon.AddPeripheral Curl Request
* SensorAddon.AddPeripheral Mos Request

```
http://192.168.33.1/rpc/SensorAddon.AddPeripheral?type="dht22"
```

```
curl -X POST -d '{"id":1,"method":"SensorAddon.AddPeripheral","params":{"type":"dht22"}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call SensorAddon.AddPeripheral '{"type":"dht22"}'
```

#### Response

* SensorAddon.AddPeripheral HTTP GET Response
* SensorAddon.AddPeripheral Curl Response
* SensorAddon.AddPeripheral Mos Response

```
{  
  "humidity:100": {},  
  "temperature:100": {}  
}
```

```
{  
  "id": 1,  
  "params": {  
    "humidity:100": {},  
    "temperature:100": {}  
  }  
}
```

```
{  
  "humidity:100": {},  
  "temperature:100": {}  
}
```

* SensorAddon.RemovePeripheral HTTP GET Request
* SensorAddon.RemovePeripheral Curl Request
* SensorAddon.RemovePeripheral Mos Request

```
http://192.168.33.1/rpc/SensorAddon.RemovePeripheral?component="input:100"
```

```
curl -X POST -d '{"id":1,"method":"SensorAddon.RemovePeripheral","params":{"component":"input:100"}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call SensorAddon.RemovePeripheral '{"component":"input:100"}'
```

#### Response

* SensorAddon.RemovePeripheral HTTP GET Response
* SensorAddon.RemovePeripheral Curl Response
* SensorAddon.RemovePeripheral Mos Response

```
null
```

```
{  
  "id": 1,  
  "params": null  
}
```

```
null
```

* SensorAddon.UpdatePeripheral HTTP GET Request
* SensorAddon.UpdatePeripheral Curl Request
* SensorAddon.UpdatePeripheral Mos Request

```
http://192.168.33.1/rpc/SensorAddon.UpdatePeripheral?component="temperature:100"&attrs={"addr":"40:255:100:6:199:204:149:177"}
```

```
curl -X POST -d '{"id":1,"method":"SensorAddon.UpdatePeripheral","params":{"component":"temperature:100","attrs":{"addr":"40:255:100:6:199:204:149:177"}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call SensorAddon.UpdatePeripheral '{"component":"temperature:100","attrs":{"addr":"40:255:100:6:199:204:149:177"}}'
```

#### Response

* SensorAddon.UpdatePeripheral HTTP GET Response
* SensorAddon.UpdatePeripheral Curl Response
* SensorAddon.UpdatePeripheral Mos Response

```
null
```

```
{  
  "id": 1,  
  "params": null  
}
```

```
null
```

* SensorAddon.GetPeripherals HTTP GET Request
* SensorAddon.GetPeripherals Curl Request
* SensorAddon.GetPeripherals Mos Request

```
http://192.168.33.1/rpc/SensorAddon.GetPeripherals
```

```
curl -X POST -d '{"id":1,"method":"SensorAddon.GetPeripherals"}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call SensorAddon.GetPeripherals
```

#### Response

* SensorAddon.GetPeripherals HTTP GET Response
* SensorAddon.GetPeripherals Curl Response
* SensorAddon.GetPeripherals Mos Response

```
{  
  "digital_in": {  
    "input:100": {}  
  },  
  "ds18b20": {  
    "temperature:100": {  
      "addr": "40:255:100:6:199:204:149:177"  
    }  
  },  
  "dht22": {},  
  "analog_in": {  
    "input:101": {}  
  }  
}
```

```
{  
  "id": 1,  
  "params": {  
    "digital_in": {  
      "input:100": {}  
    },  
    "ds18b20": {  
      "temperature:100": {  
        "addr": "40:255:100:6:199:204:149:177"  
      }  
    },  
    "dht22": {},  
    "analog_in": {  
      "input:101": {}  
    }  
  }  
}
```

```
{  
  "digital_in": {  
    "input:100": {}  
  },  
  "ds18b20": {  
    "temperature:100": {  
      "addr": "40:255:100:6:199:204:149:177"  
    }  
  },  
  "dht22": {},  
  "analog_in": {  
    "input:101": {}  
  }  
}
```

* SensorAddon.OneWireScan HTTP GET Request
* SensorAddon.OneWireScan Curl Request
* SensorAddon.OneWireScan Mos Request

```
http://192.168.33.1/rpc/SensorAddon.OneWireScan
```

```
curl -X POST -d '{"id":1,"method":"SensorAddon.OneWireScan"}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call SensorAddon.OneWireScan
```

#### Response

* SensorAddon.OneWireScan HTTP GET Response
* SensorAddon.OneWireScan Curl Response
* SensorAddon.OneWireScan Mos Response

```
{  
  "devices": [  
    {  
      "type": "ds18b20",  
      "addr": "40:255:100:6:199:204:149:177",  
      "component": null  
    },  
    {  
      "type": "ds18b20",  
      "addr": "40:255:100:6:199:204:149:178",  
      "component": "temperature:100"  
    }  
  ]  
}
```

```
{  
  "id": 1,  
  "params": {  
    "devices": [  
      {  
        "type": "ds18b20",  
        "addr": "40:255:100:6:199:204:149:177",  
        "component": null  
      },  
      {  
        "type": "ds18b20",  
        "addr": "40:255:100:6:199:204:149:178",  
        "component": "temperature:100"  
      }  
    ]  
  }  
}
```

```
{  
  "devices": [  
    {  
      "type": "ds18b20",  
      "addr": "40:255:100:6:199:204:149:177",  
      "component": null  
    },  
    {  
      "type": "ds18b20",  
      "addr": "40:255:100:6:199:204:149:178",  
      "component": "temperature:100"  
    }  
  ]  
}
```

* [Addon configuration](#addon-configuration)
* [Methods](#methods)
  + [SensorAddon.AddPeripheral](#sensoraddonaddperipheral)
  + [SensorAddon.GetPeripherals](#sensoraddongetperipherals)
  + [SensorAddon.RemovePeripheral](#sensoraddonremoveperipheral)
  + [SensorAddon.UpdatePeripheral](#sensoraddonupdateperipheral)
  + [SensorAddon.OneWireScan](#sensoraddononewirescan)
* [AddPeripheral Attributes](#addperipheral-attributes)
* [UpdatePeripheral Attributes](#updateperipheral-attributes)
* [Examples](#examples)
  + [Enable / Disable SensorAddon examples](#enable--disable-sensoraddon-examples)
  + [SensorAddon.AddPeripheral examples](#sensoraddonaddperipheral-examples)
  + [SensorAddon.RemovePeripheral example](#sensoraddonremoveperipheral-example)
  + [SensorAddon.UpdatePeripheral example](#sensoraddonupdateperipheral-example)
  + [SensorAddon.GetPeripherals example](#sensoraddongetperipherals-example)
  + [SensorAddon.OneWireScan example](#sensoraddononewirescan-example)
