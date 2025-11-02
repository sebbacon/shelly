Version: 1.0

On this page

# Shelly LoRa Add-On

Shelly LoRa add-on provides two way RF communication using LoRa radio protocol.

* [`LoRa.SetConfig`](#lorasetconfig-example) to update the the component's [configuration](#configuration)
* [`LoRa.GetConfig`](#loragetconfig-example) to obtain the the component's [configuration](#configuration)
* [`LoRa.GetStatus`](#loragetstatus-example) to obtain the the component's [status](#status)
* [`LoRa.SendBytes`](#lorasendbytes-example) to send data over LoRA RF [sendbytes](#send)

*Find more about the config properties in [config section](#configuration)*

*Find the response properties in [config section](#configuration)*

*Find the response properties in [status section](#status)*

*Find more about send data properties in [sendbytes section](#send)*

LoRa add-on can be enabled or disabled by setting `device.addon_type` parameter in [Sys](/gen2/ComponentsAndServices/Sys#configuration) config. To enable **Shelly LoRa Add-on**, `addon_type` must be set to `"LoRa"`. When add-on is enabled, device must be restarted and all related API will be accessible. To disable **Shelly LoRa Add-on**, parameter `device.addon_type` must be set to `null`, after disable device must be restarted as well.

The configuration of the LoRa component shows the current settings of the LoRa add-on.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | ID of the LoRa component instance |
| `freq` | *number* | Frequency in Hz, possible values:   | Value | Description | | --- | --- | | `[863000000,865000000]` | EU Region, Sub-band K | | `[865000000,868000000]` | EU Region, Sub-band L | | `[868000000,868600000]` | EU Region, Sub-band M | | `[868700000,869200000]` | EU Region, Sub-band N | | `[869400000,869650000]` | EU Region, Sub-band P | | `[869700000,870000000]` | EU Region, Sub-band Q | |
| `bw` | *number* | Bandwidth in kHz, for possible values see the table below |
| `dr` | *number* | Data rate (or spreading factor), possible values: [7, 12] |
| `cr` | *number* | Coding rate, possible values: [5, 8], corresponding to coding rates:[“4:5”, “4:8”] |
| `plen` | *number* | Preamble length, possible values: [6, 65535] |
| `txp` | *number* | Transmit power in dBm, possible values: [0, 14] |
| `rx_enable` | *boolean* | Enable/disable reception over RF(`optional`, the `default` is enabled) |

Possible `bandwidth` values depend on RF region.

| RF Region | EU |
| --- | --- |
| Bandwidth | 125 and 250 |

[LoRa.SetConfig Example](#lorasetconfig-example)

[LoRa.GetConfig Example](#loragetconfig-example)

The status of the LoRa add-on component contains the following properties:

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | ID of the LoRa component instance |
| `bytes_sent` | *number* | Number of bytes sent over LoRa RF channel |
| `bytes_recd` | *number* | Number of bytes received over LoRa RF channel |
| `air_time_hr_ms` | *number* | Time in milliseconds of the transmission time in the last 60 minutes |
| `send_fails` | *number* | Number of failed transmissions |
| `fw_version` | *string* | Firmware version |
| `available_updates` | *object* | Information about available updates(empty object, if no updates available). This information is automatically updated every 24 hours.   | Property | Type | Description | | --- | --- | --- | | `stable` | *object* | Shown only if stable update is available   | Property | Type | Description | | --- | --- | --- | | `version` | *string* | Version of the new firmware | | |
| `update` | *object* | Provides details of the active OTA update, if any. See the **Note** bellow   | Property | Type | Description | | --- | --- | --- | | `progress` | *number* | Progress of the update in percentages | | `state` | *string* | the update state   | Value | Description | | --- | --- | | `started` | the update has started | | `updating` | the update is in progress | | `success` | the update has finished successfully | | `error` | the update has finished with fail | | | `ts` | *number* | Unix timestamp (in UTC) when `progress` and `state` were updated | |
| `flags` | *array of strings* | Informational flags if any. Currently the following flag is supported:   | Value | Description | | --- | --- | | `duty_cycle_limit` | It is listed when recommended transmission time has been reached in the last 60 minutes | |
| `errors` | *array of strings* | Error if any. Currently the following errors are supported:   | Value | Description | | --- | --- | | `limit_reached` | It is listed when 25% transmission time has been reached in the last 60 minutes | | `addon_update_required` | Firmware has to be updated in order component to be operational | | `ota_update_failed` | Firmware update has finished with fail | |

**Note:**
Object `update` is presented in the status only during active OTA update.

Sends data over LoRa RF.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | ID of the LoRa component instance |
| `data` | *string* | Data to be sent. (**remark**: data should be encoded in 'base64') |

This notification is triggered when data is received over LoRa RF.

* `method`: "NotifyEvent"

  | Property | Type | Description |
  | --- | --- | --- |
  | `data` | *string* | Received data (**remark**: encoded in 'base64') |
  | `rssi` | *number* | RSSI of the received packet |
  | `snr` | *number* | SNR (signal / noise ratio) of the received packet |
  | `tsu` | *number* | LoRa add-on uptime in ms |

[Example Notification](#notifications-example)

* Sys.SetConfig HTTP GET Request
* Sys.SetConfig Curl Request
* Sys.SetConfig Mos Request

```
http://192.168.33.1/rpc/Sys.SetConfig?config={"device":{"addon_type":"LoRa"}}
```

```
curl -X POST -d '{"id":1,"method":"Sys.SetConfig","params":{"config":{"device":{"addon_type":"LoRa"}}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Sys.SetConfig '{"config":{"device":{"addon_type":"LoRa"}}}'
```

#### Response

* Sys.SetConfig HTTP GET Response
* Sys.SetConfig Curl Response
* Sys.SetConfig Mos Response

```
{  
  "restart_required": true  
}
```

```
{  
  "id": 1,  
  "src": "shelly1pmg3-dcda0ce0d36c",  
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

#### Response

* Sys.SetConfig HTTP GET Response
* Sys.SetConfig Curl Response
* Sys.SetConfig Mos Response

```
{  
  "restart_required": true  
}
```

```
{  
  "id": 1,  
  "src": "shelly1pmg3-dcda0ce0d36c",  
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

* LoRa.SetConfig HTTP GET Request
* LoRa.SetConfig Curl Request
* LoRa.SetConfig Mos Request

```
http://192.168.33.1/rpc/LoRa.SetConfig?id=100&config={"txp":12}
```

```
curl -X POST -d '{"id":1,"method":"LoRa.SetConfig","params":{"id":100,"config":{"txp":12}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call LoRa.SetConfig '{"id":100,"config":{"txp":12}}'
```

#### Response

* LoRa.SetConfig HTTP GET Response
* LoRa.SetConfig Curl Response
* LoRa.SetConfig Mos Response

```
{  
  "restart_required": false  
}
```

```
{  
  "id": 1,  
  "src": "shelly1pmg3-dcda0ce0d36c",  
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

* LoRa.GetConfig HTTP GET Request
* LoRa.GetConfig Curl Request
* LoRa.GetConfig Mos Request

```
http://192.168.33.1/rpc/LoRa.GetConfig?id=100
```

```
curl -X POST -d '{"id":1,"method":"LoRa.GetConfig","params":{"id":100}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call LoRa.GetConfig '{"id":100}'
```

#### Response

* LoRa.GetConfig HTTP GET Response
* LoRa.GetConfig Curl Response
* LoRa.GetConfig Mos Response

```
{  
  "id": 100,  
  "freq": 865000000,  
  "bw": 12,  
  "dr": 5,  
  "plen": 8,  
  "txp": 14  
}
```

```
{  
  "id": 1,  
  "src": "shelly1pmg3-dcda0ce0d36c",  
  "params": {  
    "id": 100,  
    "freq": 865000000,  
    "bw": 12,  
    "dr": 5,  
    "plen": 8,  
    "txp": 14  
  }  
}
```

```
{  
  "id": 100,  
  "freq": 865000000,  
  "bw": 12,  
  "dr": 5,  
  "plen": 8,  
  "txp": 14  
}
```

* LoRa.GetStatus HTTP GET Request
* LoRa.GetStatus Curl Request
* LoRa.GetStatus Mos Request

```
http://192.168.33.1/rpc/LoRa.GetStatus?id=100
```

```
curl -X POST -d '{"id":1,"method":"LoRa.GetStatus","params":{"id":100}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call LoRa.GetStatus '{"id":100}'
```

#### Response

* LoRa.GetStatus HTTP GET Response
* LoRa.GetStatus Curl Response
* LoRa.GetStatus Mos Response

```
{  
  "id": 100,  
  "bytes_sent": 69280,  
  "bytes_recd": 44,  
  "air_time_hr_ms": 893342,  
  "send_fails": 0,  
  "fw_version": "1.11.1",  
  "available_updates": {  
    "stable": {  
      "version": "1.11.2"  
    }  
  },  
  "update": {  
    "progress": 95,  
    "state": "updating",  
    "ts": 1739763916.762901  
  },  
  "errors": [  
    "addon_update_required"  
  ]  
}
```

```
{  
  "id": 1,  
  "src": "shelly1pmg3-dcda0ce0d36c",  
  "params": {  
    "id": 100,  
    "bytes_sent": 69280,  
    "bytes_recd": 44,  
    "air_time_hr_ms": 893342,  
    "send_fails": 0,  
    "fw_version": "1.11.1",  
    "available_updates": {  
      "stable": {  
        "version": "1.11.2"  
      }  
    },  
    "update": {  
      "progress": 95,  
      "state": "updating",  
      "ts": 1739763916.762901  
    },  
    "errors": [  
      "addon_update_required"  
    ]  
  }  
}
```

```
{  
  "id": 100,  
  "bytes_sent": 69280,  
  "bytes_recd": 44,  
  "air_time_hr_ms": 893342,  
  "send_fails": 0,  
  "fw_version": "1.11.1",  
  "available_updates": {  
    "stable": {  
      "version": "1.11.2"  
    }  
  },  
  "update": {  
    "progress": 95,  
    "state": "updating",  
    "ts": 1739763916.762901  
  },  
  "errors": [  
    "addon_update_required"  
  ]  
}
```

* LoRa.SendBytes HTTP GET Request
* LoRa.SendBytes Curl Request
* LoRa.SendBytes Mos Request

```
http://192.168.33.1/rpc/LoRa.SendBytes?id=100&data="MDEyMzQ1Njc4OQ=="
```

```
curl -X POST -d '{"id":1,"method":"LoRa.SendBytes","params":{"id":100,"data":"MDEyMzQ1Njc4OQ=="}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call LoRa.SendBytes '{"id":100,"data":"MDEyMzQ1Njc4OQ=="}'
```

#### Response

* LoRa.SendBytes HTTP GET Response
* LoRa.SendBytes Curl Response
* LoRa.SendBytes Mos Response

```
null
```

```
{  
  "id": 1,  
  "src": "shelly1pmg3-dcda0ce0d36c",  
  "params": null  
}
```

```
null
```

Notify data is received over LoRa RF.

```
{  
   "src": "shelly1pmg3-dcda0ce0d36c",  
   "dst": "user_1",  
   "method": "NotifyEvent",  
   "params": {  
      "ts": 1631266595.43,  
      "events": [  
        {  
          "component": "lora:100",  
          "id": 100,  
          "event": "lora",  
          "ts": 1631266595.43,  
          "info": {  
                "data": "MDEyMzQ1Njc4OQ==",  
                "rssi": -70,  
                "snr": 8,  
                "tsu": 16212139809  
              }  
          ],  
        }  
      ]  
   }  
}
```

* [Methods](#methods)
  + [LoRa.SetConfig](#lorasetconfig)
  + [LoRa.GetConfig](#loragetconfig)
  + [LoRa.GetStatus](#loragetstatus)
  + [LoRa.SendBytes](#lorasendbytes)
* [Configuration](#configuration)
* [Status](#status)
* [Send](#send)
* [Notifications](#notifications)
* [Examples](#examples)
  + [Enable / Disable LoRa Add-on examples](#enable--disable-lora-add-on-examples)
  + [Enable LoRa Add-on](#enable-lora-add-on)
  + [Disable LoRa Add-on](#disable-lora-add-on)
  + [LoRa.SetConfig example](#lorasetconfig-example)
  + [LoRa.GetConfig example](#loragetconfig-example)
  + [LoRa.GetStatus example](#loragetstatus-example)
  + [LoRa.SendBytes example](#lorasendbytes-example)
  + [Notifications example](#notifications-example)
