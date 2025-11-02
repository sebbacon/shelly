This is documentation for Shelly Technical Documentation **0.14**, which is no longer actively maintained.

For up-to-date documentation, see the **[latest version](/gen2/ComponentsAndServices/WiFi)** (1.0).

Version: 0.14

On this page

# WiFi

The WiFi component handles wireless connection services of a device. The Wifi component uses `Wifi` as RPC namespace and provides the methods:

* [`Wifi.GetConfig`](#wifigetconfig-example) to obtain the component's [configuration](#configuration)
* [`Wifi.SetConfig`](#wifisetconfig-example) to update the component's [configuration](#configuration)
* [`Wifi.GetStatus`](#wifigetstatus-example) to obtain the component's [status](#status)
* [`Wifi.Scan`](#wifiscan) to scan for available WiFi APs
* [`Wifi.ListAPClients`](#wifilistapclients) lists clients connnected to the device's AP.

It uses the key `wifi` when enumerated in objects including multiple component payloads, like `Shelly.GetStatus`.

*Since version 0.11.0*

Range extender functionality is part of the device's WiFi characteristcs. It enables a Gen2 Shelly device to provide internet connectivity to other shellies connected to its access point with otherwise poor WiFi coverage. It is available on non battery operated devices. Some of the configuration and status properties are specific to this functionality and only available when it is present. It is advisable to enable range extender functionality only when the AP is secured.

*Find more about the config properties in [config section](#configuration)*

*Find the Wifi.GetConfig response properties in [config section](#configuration)*

*Find more about the status response properties in [status section](#status)*

This method returns list of all available networks.

This method takes no parameters.

Attributes in the result:

| Property | Type | Description |
| --- | --- | --- |
| `results` | *array of objects* | Each of these JSON object contains:   | Property | Type | Description | | --- | --- | --- | | `ssid` | *string or null* | Ssid of the network (`null` in case of hidden network) | | `bssid` | *string* | Bssid of the network | | `auth` | *number* | Authentication method. Range of values: `0`->OPEN, `1`->WEP, `2`->WPA\_PSK, `3`->WPA2\_PSK, `4`->WPA\_WPA2\_PSK, `5`->WPA2\_ENTERPRISE | | `channel` | *number* | Network channel | | `rssi` | *number* | Strength of the signal in dBms | |

This method returns list of clients currently connected to the device's access point. Available only when the range extender functionality is available on the device and both AP and RangeExtender are enabled. This method does not require authentication (even when authentication is enabled).

This method takes no parameters.

Attributes in the result:

| Property | Type | Description |
| --- | --- | --- |
| `ts` | *number or null* | Unix timestamp of the request, `null` if device is not synced with SNTP |
| `ap_clients` | *array of objects* | List of objects with information about clients currently connected to the AP of the device containing:   | Property | Type | Description | | --- | --- | --- | | `mac` | *string* | MAC address of the client | | `ip` | *string* | IP address of the client | | `ip_static` | *boolean* | True if the IP is static, false otherwise | | `mport` | *number* | Mapped port, `0` if range extender is not enabled or the port used by NAT. It maps to port 80 of the client. | | `since` | *number* | Unix timestamp of the moment the client connected to the AP | |

The configuration of the WiFi component contains information about the access point of the device, the network stations and the roaming settings.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `ap` | *object* | Information about the access point   | Property | Type | Description | | --- | --- | --- | | `ssid` | *string* | *readonly* SSID of the access point | | `pass` | *string or null* | Password for the ssid, *writeonly*. Must be provided if you provide `ssid` | | `is_open` | *boolean* | True if the access point is open, false otherwise | | `enable` | *boolean* | True if the access point is enabled, false otherwise | | `range_extender` | *object* | Range extender configuration object, available only when range extender functionality is present.   | Property | Type | Description | | --- | --- | --- | | `enable` | *boolean* | True if range extender functionality is enabled, false otherwise | | |
| `sta` | *object* | Information about the sta configuration   | Property | Type | Description | | --- | --- | --- | | `ssid` | *string or null* | Ssid of the network. | | `pass` | *string or null* | Password for the ssid, *writeonly*. Must be provided if you provide `ssid` | | `is_open` | *boolean* | True if the network is open, i.e. no password is set, false otherwise, *readonly* | | `enable` | *boolean* | True if the configuration is enabled, false otherwise | | `ipv4mode` | *string* | IPv4 mode. Range of values: `dhcp`, `static` | | `ip` | *string or null* | Ip to use when `ipv4mode` is `static` | | `netmask` | *string or null* | Netmask to use when `ipv4mode` is `static` | | `gw` | *string or null* | Gateway to use when `ipv4mode` is `static` | | `nameserver` | *string or null* | Nameserver to use when `ipv4mode` is `static` | |
| `sta1` | *object* | Identical to `sta`. It will be used as fallback when the device is unable to connect to the `sta` network. |
| `roam` | *object* | WiFi roaming configuration   | Property | Type | Description | | --- | --- | --- | | `rssi_thr` | *number* | Rssi threshold - when reached will trigger the access point roaming. Default value: -80 | | `interval` | *number* | Interval at which to scan for better access points. Enabled if set to positive number, disabled if set to 0. Default value: 60 | |

note

When changing WiFi station configuration the proccess of applying it causes the Shelly to perform reconnection to the AP(s) about a second after the new config is stored. Connected agents, inbound websocket or outbound MQTT, might experience disconnect events if IP connectivity is over WiFi. Implementations should consider timeouts, LWT notifications, and reconnects after this configuration change.

caution

In case you want to set a new password-protected WiFi network in your configuration through WiFi.SetConfig, you must include the property `pass`: string (specifying the network password), together with the `ssid` in the `config` object. This property is not shown in the response of WiFi.GetConfig to prevent leaking credentials.

The status of the WiFi component contains information about the state of the WiFi connection of the device.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `sta_ip` | *string or null* | Ip of the device in the network (`null` if disconnected) |
| `status` | *string* | Status of the connection. Range of values: `disconnected`, `connecting`, `connected`, `got ip` |
| `ssid` | *string or null* | Ssid of the network (`null` if disconnected) |
| `rssi` | *number* | Strength of the signal in dBms |
| `ap_client_count` | *number* | Number of clients connected to the access point. Present only when AP is enabled and range extender functionality is present and enabled. |

This section describes notifications for events specific to the Wifi component. For general information please see
[this page](/gen2/0.14/General/Notifications).

* WiFi.SetConfig HTTP GET Request
* WiFi.SetConfig Curl Request
* WiFi.SetConfig Mos Request

```
http://192.168.33.1/rpc/WiFi.SetConfig?config={"sta":{"ssid":"Shelly","pass":"Shelly","enable":true}}
```

```
curl -X POST -d '{"id":1,"method":"WiFi.SetConfig","params":{"config":{"sta":{"ssid":"Shelly","pass":"Shelly","enable":true}}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call WiFi.SetConfig '{"config":{"sta":{"ssid":"Shelly","pass":"Shelly","enable":true}}}'
```

#### Response

* WiFi.SetConfig HTTP GET Response
* WiFi.SetConfig Curl Response
* WiFi.SetConfig Mos Response

```
{  
  "restart_required": false  
}
```

```
{  
  "id": 1,  
  "src": "shellypro4pm-f008d1d8b8b8",  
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

* WiFi.GetConfig HTTP GET Request
* WiFi.GetConfig Curl Request
* WiFi.GetConfig Mos Request

```
http://192.168.33.1/rpc/WiFi.GetConfig
```

```
curl -X POST -d '{"id":1,"method":"WiFi.GetConfig"}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call WiFi.GetConfig
```

#### Response

* WiFi.GetConfig HTTP GET Response
* WiFi.GetConfig Curl Response
* WiFi.GetConfig Mos Response

```
{  
  "ap": {  
    "ssid": "ShellyPlus2PM-A8032AB636EC",  
    "is_open": true,  
    "enable": true,  
    "range_extender": {  
      "enable": false  
    }  
  },  
  "sta": {  
    "ssid": "Allterco WiFi",  
    "is_open": false,  
    "enable": true,  
    "ipv4mode": "dhcp",  
    "ip": null,  
    "netmask": null,  
    "gw": null,  
    "nameserver": null  
  },  
  "sta1": {  
    "ssid": null,  
    "is_open": true,  
    "enable": false,  
    "ipv4mode": "dhcp",  
    "ip": null,  
    "netmask": null,  
    "gw": null,  
    "nameserver": null  
  },  
  "roam": {  
    "rssi_thr": -80,  
    "interval": 60  
  }  
}
```

```
{  
  "id": 1,  
  "src": "shellypro4pm-f008d1d8b8b8",  
  "params": {  
    "ap": {  
      "ssid": "ShellyPlus2PM-A8032AB636EC",  
      "is_open": true,  
      "enable": true,  
      "range_extender": {  
        "enable": false  
      }  
    },  
    "sta": {  
      "ssid": "Allterco WiFi",  
      "is_open": false,  
      "enable": true,  
      "ipv4mode": "dhcp",  
      "ip": null,  
      "netmask": null,  
      "gw": null,  
      "nameserver": null  
    },  
    "sta1": {  
      "ssid": null,  
      "is_open": true,  
      "enable": false,  
      "ipv4mode": "dhcp",  
      "ip": null,  
      "netmask": null,  
      "gw": null,  
      "nameserver": null  
    },  
    "roam": {  
      "rssi_thr": -80,  
      "interval": 60  
    }  
  }  
}
```

```
{  
  "ap": {  
    "ssid": "ShellyPlus2PM-A8032AB636EC",  
    "is_open": true,  
    "enable": true,  
    "range_extender": {  
      "enable": false  
    }  
  },  
  "sta": {  
    "ssid": "Allterco WiFi",  
    "is_open": false,  
    "enable": true,  
    "ipv4mode": "dhcp",  
    "ip": null,  
    "netmask": null,  
    "gw": null,  
    "nameserver": null  
  },  
  "sta1": {  
    "ssid": null,  
    "is_open": true,  
    "enable": false,  
    "ipv4mode": "dhcp",  
    "ip": null,  
    "netmask": null,  
    "gw": null,  
    "nameserver": null  
  },  
  "roam": {  
    "rssi_thr": -80,  
    "interval": 60  
  }  
}
```

* WiFi.GetStatus HTTP GET Request
* WiFi.GetStatus Curl Request
* WiFi.GetStatus Mos Request

```
http://192.168.33.1/rpc/WiFi.GetStatus
```

```
curl -X POST -d '{"id":1,"method":"WiFi.GetStatus"}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call WiFi.GetStatus
```

#### Response

* WiFi.GetStatus HTTP GET Response
* WiFi.GetStatus Curl Response
* WiFi.GetStatus Mos Response

```
{  
  "sta_ip": "192.168.206.97",  
  "status": "got ip",  
  "ssid": "Allterco WiFi",  
  "rssi": -56,  
  "ap_client_count": 0  
}
```

```
{  
  "id": 1,  
  "src": "shellypro4pm-f008d1d8b8b8",  
  "params": {  
    "sta_ip": "192.168.206.97",  
    "status": "got ip",  
    "ssid": "Allterco WiFi",  
    "rssi": -56,  
    "ap_client_count": 0  
  }  
}
```

```
{  
  "sta_ip": "192.168.206.97",  
  "status": "got ip",  
  "ssid": "Allterco WiFi",  
  "rssi": -56,  
  "ap_client_count": 0  
}
```

* WiFi.Scan HTTP GET Request
* WiFi.Scan Curl Request
* WiFi.Scan Mos Request

```
http://192.168.33.1/rpc/WiFi.Scan
```

```
curl -X POST -d '{"id":1,"method":"WiFi.Scan"}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call WiFi.Scan
```

#### Response

* WiFi.Scan HTTP GET Response
* WiFi.Scan Curl Response
* WiFi.Scan Mos Response

```
{  
  "results": [  
    {  
      "ssid": "ShellyPro4PM-F008D1D89064",  
      "bssid": "f0:08:d1:d8:90:65",  
      "auth": 0,  
      "channel": 11,  
      "rssi": -70  
    },  
    {  
      "ssid": "Shelly",  
      "bssid": "26:18:d6:82:2b:80",  
      "auth": 3,  
      "channel": 11,  
      "rssi": -87  
    },  
    {  
      "ssid": "Allterco Guests",  
      "bssid": "ba:fb:e4:f7:0f:7f",  
      "auth": 0,  
      "channel": 6,  
      "rssi": -59  
    }  
  ]  
}
```

```
{  
  "id": 1,  
  "src": "shellypro4pm-f008d1d8b8b8",  
  "params": {  
    "results": [  
      {  
        "ssid": "ShellyPro4PM-F008D1D89064",  
        "bssid": "f0:08:d1:d8:90:65",  
        "auth": 0,  
        "channel": 11,  
        "rssi": -70  
      },  
      {  
        "ssid": "Shelly",  
        "bssid": "26:18:d6:82:2b:80",  
        "auth": 3,  
        "channel": 11,  
        "rssi": -87  
      },  
      {  
        "ssid": "Allterco Guests",  
        "bssid": "ba:fb:e4:f7:0f:7f",  
        "auth": 0,  
        "channel": 6,  
        "rssi": -59  
      }  
    ]  
  }  
}
```

```
{  
  "results": [  
    {  
      "ssid": "ShellyPro4PM-F008D1D89064",  
      "bssid": "f0:08:d1:d8:90:65",  
      "auth": 0,  
      "channel": 11,  
      "rssi": -70  
    },  
    {  
      "ssid": "Shelly",  
      "bssid": "26:18:d6:82:2b:80",  
      "auth": 3,  
      "channel": 11,  
      "rssi": -87  
    },  
    {  
      "ssid": "Allterco Guests",  
      "bssid": "ba:fb:e4:f7:0f:7f",  
      "auth": 0,  
      "channel": 6,  
      "rssi": -59  
    }  
  ]  
}
```

* WiFi.ListAPClients HTTP GET Request
* WiFi.ListAPClients Curl Request
* WiFi.ListAPClients Mos Request

```
http://192.168.33.1/rpc/WiFi.ListAPClients
```

```
curl -X POST -d '{"id":1,"method":"WiFi.ListAPClients"}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call WiFi.ListAPClients
```

#### Response

* WiFi.ListAPClients HTTP GET Response
* WiFi.ListAPClients Curl Response
* WiFi.ListAPClients Mos Response

```
{  
  "ts": 1655723139,  
  "ap_clients": [  
    {  
      "mac": "a4:97:b1:d0:59:65",  
      "ip": "192.168.33.64",  
      "ip_static": false,  
      "mport": 0,  
      "since": 1655723070  
    }  
  ]  
}
```

```
{  
  "id": 1,  
  "src": "shellypro4pm-f008d1d8b8b8",  
  "params": {  
    "ts": 1655723139,  
    "ap_clients": [  
      {  
        "mac": "a4:97:b1:d0:59:65",  
        "ip": "192.168.33.64",  
        "ip_static": false,  
        "mport": 0,  
        "since": 1655723070  
      }  
    ]  
  }  
}
```

```
{  
  "ts": 1655723139,  
  "ap_clients": [  
    {  
      "mac": "a4:97:b1:d0:59:65",  
      "ip": "192.168.33.64",  
      "ip_static": false,  
      "mport": 0,  
      "since": 1655723070  
    }  
  ]  
}
```

The Wifi component can send notifications for the following events:

* Wifi STA connection attempt failed:

> *Example 1:*
>
> Notify that Wifi STA connection attempt has failed.
>
> ```
> {  
>    "src": "shellypro4pm-f008d1d8b8b8",  
>    "dst": "user_1",  
>    "method": "NotifyEvent",  
>    "params": {  
>       "ts": 1631267074.94,  
>       "events": [  
>          {  
>             "component": "wifi",  
>             "event": "sta_connect_fail",  
>             "reason": 15,  
>             "ts": 1631267074.94  
>          }  
>       ]  
>    }  
> }
> ```

`reason`: number, see [this reference](https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-reference/network/esp_wifi.html#_CPPv417wifi_err_reason_t) for details

* Wifi STA disconnect:

> *Example 2:*
>
> Notify that Wifi STA has disconnected.
>
> ```
> {  
>    "src": "shellypro4pm-f008d1d8b8b8",  
>    "dst": "user_1",  
>    "method": "NotifyEvent",  
>    "params": {  
>       "ts": 1631267029.96,  
>       "events": [  
>          {  
>             "component": "wifi",  
>             "event": "sta_disconnected",  
>             "sta_ip": null,  
>             "ssid": null,  
>             "reason": 8,  
>             "ts": 1631267029.96  
>          }  
>       ]  
>    }  
> }
> ```

`reason`: number, see [this reference](https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-reference/network/esp_wifi.html#_CPPv417wifi_err_reason_t) for details

* [RangeExtender](#rangeextender)
* [Methods](#methods)
  + [Wifi.SetConfig](#wifisetconfig)
  + [Wifi.GetConfig](#wifigetconfig)
  + [Wifi.GetStatus](#wifigetstatus)
  + [WiFi.Scan](#wifiscan)
  + [WiFi.ListAPClients](#wifilistapclients)
* [Configuration](#configuration)
* [Status](#status)
* [Notifications](#notifications)
* [Example](#example)
  + [Wifi.SetConfig example](#wifisetconfig-example)
  + [Wifi.GetConfig example](#wifigetconfig-example)
  + [Wifi.GetStatus example](#wifigetstatus-example)
  + [WiFi.Scan example](#wifiscan-example)
  + [Wifi.ListAPClients example](#wifilistapclients-example)
  + [Notifications example](#notifications-example)
