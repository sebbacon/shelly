Version: 1.0

On this page

# Shelly UART Add-On

UART add-on provides RPC communication over UART bus to extend the device functionality, having external add-on plugged to Shelly device serial interface.  
Currently [Shelly LoRa](/gen2/Addons/ShellyLoRaAddon) add-on is supported.

* [`AddOn.GetInfo`](#addongetinfo-example) to get information about UART add-on [GetInfo](#getinfo)
* [`AddOn.CheckForUpdate`](#addoncheckforupdate-example) to get if add-on firmware update is available [CheckForUpdate](#checkforupdate)
* [`AddOn.Update`](#addonupdate-example) to update firmware version if available [Update](#update)

*Find the request and response properties in [GetInfo section](#getinfo)*

*Find the request and response properties in [CheckForUpdate section](#checkforupdate)*

*Find more about request properties in [Update section](#update)*

The method gets information about plugged add-on.

The method takes no parameters.

Attributes in the result (only the ones available are shown):

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `type` | *string* | Plugged add-on's type for example `LoRa` |
| `hw_ver` | *string* | Add-on's hardware revision |
| `fw_ver` | *string* | Add-on's firmware version |

The method checks for new firmware version of the plugged add-on and returns information about it. If no update is available returns `null` as a result.

The method takes no parameters.

Attributes in the result (only the ones available are shown):

| Property | Type | Description |
| --- | --- | --- |
| `available_updates` | *object* | Information about available updates. This information is automatically updated every 24 hours.   | Property | Type | Description | | --- | --- | --- | | `type` | *string* | Plugged add-on's type for example `LoRa` |  | Property | Type | Description | | --- | --- | --- | | `stable` | *object* | Shown only if stable update is available   | Property | Type | Description | | --- | --- | --- | | `version` | *string* | Version of the new firmware | | |

The method updates the firmware version of the plugged add-on.

| Property | Type | Description |
| --- | --- | --- |
| `timeout` | *number* | Timeout for firmware update attempts,default is `300` miliseconds. **optional** |
| `url` | *string* | Url address of the update. **optional** |

* AddOn.GetInfo HTTP GET Request
* AddOn.GetInfo Curl Request
* AddOn.GetInfo Mos Request

```
http://192.168.33.1/rpc/AddOn.GetInfo
```

```
curl -X POST -d '{"id":1,"method":"AddOn.GetInfo"}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call AddOn.GetInfo
```

#### Response

* AddOn.GetInfo HTTP GET Response
* AddOn.GetInfo Curl Response
* AddOn.GetInfo Mos Response

```
{  
  "type": "LoRa",  
  "hw_ver": "1.2.0",  
  "fw_ver": "1.9.0"  
}
```

```
{  
  "id": 1,  
  "src": "shelly1pmg3-dcda0ce0d36c",  
  "params": {  
    "type": "LoRa",  
    "hw_ver": "1.2.0",  
    "fw_ver": "1.9.0"  
  }  
}
```

```
{  
  "type": "LoRa",  
  "hw_ver": "1.2.0",  
  "fw_ver": "1.9.0"  
}
```

* AddOn.CheckForUpdate HTTP GET Request
* AddOn.CheckForUpdate Curl Request
* AddOn.CheckForUpdate Mos Request

```
http://192.168.33.1/rpc/AddOn.CheckForUpdate
```

```
curl -X POST -d '{"id":1,"method":"AddOn.CheckForUpdate"}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call AddOn.CheckForUpdate
```

#### Response

* AddOn.CheckForUpdate HTTP GET Response
* AddOn.CheckForUpdate Curl Response
* AddOn.CheckForUpdate Mos Response

```
{  
  "available_updates": {  
    "type": "LoRa",  
    "stable": {  
      "version": "1.9.0"  
    }  
  }  
}
```

```
{  
  "id": 1,  
  "src": "shelly1pmg3-dcda0ce0d36c",  
  "params": {  
    "available_updates": {  
      "type": "LoRa",  
      "stable": {  
        "version": "1.9.0"  
      }  
    }  
  }  
}
```

```
{  
  "available_updates": {  
    "type": "LoRa",  
    "stable": {  
      "version": "1.9.0"  
    }  
  }  
}
```

* AddOn.Update HTTP GET Request
* AddOn.Update Curl Request
* AddOn.Update Mos Request

```
http://192.168.33.1/rpc/AddOn.Update?timeout=600
```

```
curl -X POST -d '{"id":1,"method":"AddOn.Update","params":{"timeout":600}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call AddOn.Update '{"timeout":600}'
```

* [Methods](#methods)
  + [AddOn.GetInfo](#addongetinfo)
  + [AddOn.CheckForUpdate](#addoncheckforupdate)
  + [AddOn.Update](#addonupdate)
  + [GetInfo](#getinfo)
  + [CheckForUpdate](#checkforupdate)
  + [Update](#update)
* [Examples](#examples)
  + [AddOn.GetInfo Example](#addongetinfo-example)
  + [AddOn.CheckForUpdate Example](#addoncheckforupdate-example)
  + [AddOn.Update Example](#addonupdate-example)
