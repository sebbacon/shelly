Version: 1.0

On this page

# KNX

caution

Available as preview since `1.4.0-beta1`. The API is subject to change.

note

Available only for Gen3 and Gen2 Pro\* devices.

`KNX` integration enables Shelly devices to become part of [`KNX`](https://www.knx.org/knx-en/for-your-home/) installations and expose selected Shelly functionality to KNX automations. KNX enabled Shelly devices allow selected Shelly components to be controlled from the KNX installation and also provide information or control it. In the first release supported are [`Input`](/gen2/ComponentsAndServices/Input), [`Light`](/gen2/ComponentsAndServices/Light), [`Switch`](/gen2/ComponentsAndServices/Switch) and [`Cover`](/gen2/ComponentsAndServices/Cover) components. Configuration of these components is extended to include KNX specific settings which enable certain KNX functionality and there is a global `KNX` component responsible for common configuration and functionality.

KNXIP/Routing is used to connect to KNX installations and existence of KNXIP router connected to the network of a Shelly device network interface is assumed.
The router is automatically discovered if present and is required for Shelly KNX functionality to work. KNXIP/Tunneling is not supported.

The management is accomplished through RPC methods within the `KNX` namespace:

* [`KNX.GetConfig`](#knxgetconfig) to obtain the global component's [configuration](#configuration)
* [`KNX.SetConfig`](#knxsetconfig) to update the global component's [configuration](#configuration)
* [`KNX.GetStatus`](#knxgetstatus) to obtain the global component's [status](#status)
* [`KNX.GetComponentConfig`](#knxgetcomponentconfig) to get the KNX specific configuration of selected Shelly component supporting KNX.
* [`KNX.SetComponentConfig`](#knxsetcomponentconfig) to set KNX specific configuration of selected Shelly component supporting KNX.
* [`KNX.ListComponents`](#knxlistcomponents) to list all available for the device components supporting KNX functionality with their KNX confgurations

*Find more about the global component's config properties in its [config section](#configuration)*

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `config` | *object* | General KNX configuration |

*Find more about the global component's config properties in its [config section](#configuration)*

The global KNX component does not have status at the moment.

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `key` | *string* | Key of the related Shelly component. (in format `<type>:<cid>`, for example `input:0`) |

This method returns KNX configuration specific for the Shelly component type, Including current KNX revision.

*Find more about `KNX Input` configuration properties in the corresponding [config section](/gen2/Integrations/KNX/KNXInput#configuration)*  
*Find more about `KNX Input` operation in the corresponding [functionality section](/gen2/Integrations/KNX/KNXInput#functionality)*

*Find more about `KNX Light` configuration properties in the corresponding [config section](/gen2/Integrations/KNX/KNXLight#configuration)*  
*Find more about `KNX Light` operation in the corresponding [functionality section](/gen2/Integrations/KNX/KNXLight#functionality)*

*Find more about `KNX Switch` configuration properties in the corresponding [config section](/gen2/Integrations/KNX/KNXSwitch#configuration)*  
*Find more about `KNX Switch` operation in the corresponding [functionality section](/gen2/Integrations/KNX/KNXSwitch#functionality)*

*Find more about `KNX Cover` configuration properties in the corresponding [config section](/gen2/Integrations/KNX/KNXCover#configuration)*  
*Find more about `KNX Cover` operation in the corresponding [functionality section](/gen2/Integrations/KNX/KNXCover#functionality)*

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `key` | *string* | Key of the related Shelly component. (in format `<type>:<cid>`, for example `input:0`) |
| `config` | *object* | KNX configuration for the related Shelly component specific to its type |

This method will validate and update correpsonding KNX configuration. It will return an error if the supplied config object fails validation or the update fails and a JSON object containing the updated KNX revision on success.

*Find more about `KNX Input` configuration properties in the corresponding [config section](/gen2/Integrations/KNX/KNXInput#configuration)*  
*Find more about `KNX Input` operation in the corresponding [functionality section](/gen2/Integrations/KNX/KNXInput#functionality)*

*Find more about `KNX Light` configuration properties in the corresponding [config section](/gen2/Integrations/KNX/KNXLight#configuration)*  
*Find more about `KNX Light` operation in the corresponding [functionality section](/gen2/Integrations/KNX/KNXLight#functionality)*

*Find more about `KNX Switch` configuration properties in the corresponding [config section](/gen2/Integrations/KNX/KNXSwitch#configuration)*  
*Find more about `KNX Switch` operation in the corresponding [functionality section](/gen2/Integrations/KNX/KNXSwitch#functionality)*

*Find more about `KNX Cover` configuration properties in the corresponding [config section](/gen2/Integrations/KNX/KNXCover#configuration)*  
*Find more about `KNX Cover` operation in the corresponding [functionality section](/gen2/Integrations/KNX/KNXCover#functionality)*

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `offset` | *number* | Starting index of the element in the paginated repsonse list. **Optional**, default `0` |

This method will return the current KNX revision and the list of available on the device KNX configurations.

note

KNX component methods are available when the KNX `enable` flag is set in the global configuration.

note

A global KNX revision is maintained, which is incremented on each change of KNX configuration and is included in the status of the [`System`](/gen2/ComponentsAndServices/Sys) component, status change events are also triggered. All KNX component methods include this revision number in the response.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `enable` | *boolean* | Global KNX enable flag, initially `false`. Changing it requires restart. When enabled and after restart default KNX configuration for relevant components is created and KNX functionality becomes available. |
| `ia` | *string* | KNX individual address applicable to all available KNX components. Defaults to the reserved address `15.15.255` and must be changed when enabling KNX. Specified value must be unique for the KNX installation. |
| `routing` | *object* | KNXIP/Routing properties   | Property | Type | Description | | --- | --- | --- | | `addr` | *string* | Multicast address and port specified as `IP:port`. Defaults to the reserved by KNX default multicast address and port (`224.0.23.12:3671`). Valid multicast address must be specified, set to `null` to restore default. Changing this property requires restart. | |

The global KNX component does not have status at the moment.

* KNX.GetConfig HTTP GET Request
* KNX.GetConfig Curl Request
* KNX.GetConfig Mos Request

```
http://192.168.33.1/rpc/KNX.GetConfig
```

```
curl -X POST -d '{"id":1,"method":"KNX.GetConfig"}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call KNX.GetConfig
```

#### Response

* KNX.GetConfig HTTP GET Response
* KNX.GetConfig Curl Response
* KNX.GetConfig Mos Response

```
{  
  "enable": true,  
  "ia": "1.1.9",  
  "routing": {  
    "addr": "224.0.23.12:3671"  
  }  
}
```

```
{  
  "id": 1,  
  "src": "shellypro1pm-ec62608a98a4",  
  "params": {  
    "enable": true,  
    "ia": "1.1.9",  
    "routing": {  
      "addr": "224.0.23.12:3671"  
    }  
  }  
}
```

```
{  
  "enable": true,  
  "ia": "1.1.9",  
  "routing": {  
    "addr": "224.0.23.12:3671"  
  }  
}
```

* KNX.SetConfig HTTP GET Request
* KNX.SetConfig Curl Request
* KNX.SetConfig Mos Request

```
http://192.168.33.1/rpc/KNX.SetConfig?config={"enable":true}
```

```
curl -X POST -d '{"id":1,"method":"KNX.SetConfig","params":{"config":{"enable":true}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call KNX.SetConfig '{"config":{"enable":true}}'
```

#### Response

* KNX.SetConfig HTTP GET Response
* KNX.SetConfig Curl Response
* KNX.SetConfig Mos Response

```
{  
  "restart_required": true  
}
```

```
{  
  "id": 1,  
  "src": "shellypro1pm-ec62608a98a4",  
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

* KNX.GetStatus HTTP GET Request
* KNX.GetStatus Curl Request
* KNX.GetStatus Mos Request

```
http://192.168.33.1/rpc/KNX.GetStatus
```

```
curl -X POST -d '{"id":1,"method":"KNX.GetStatus"}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call KNX.GetStatus
```

#### Response

* KNX.GetStatus HTTP GET Response
* KNX.GetStatus Curl Response
* KNX.GetStatus Mos Response

```
{}
```

```
{  
  "id": 1,  
  "src": "shellypro1pm-ec62608a98a4",  
  "params": {}  
}
```

```
{}
```

* KNX.GetComponentConfig HTTP GET Request
* KNX.GetComponentConfig Curl Request
* KNX.GetComponentConfig Mos Request

```
http://192.168.33.1/rpc/KNX.GetComponentConfig?key="switch:0"
```

```
curl -X POST -d '{"id":1,"method":"KNX.GetComponentConfig","params":{"key":"switch:0"}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call KNX.GetComponentConfig '{"key":"switch:0"}'
```

#### Response

* KNX.GetComponentConfig HTTP GET Response
* KNX.GetComponentConfig Curl Response
* KNX.GetComponentConfig Mos Response

```
{  
  "rev": 36,  
  "config": {  
    "key": "switch:0",  
    "cmd": {  
      "control": [  
        "1/1/4"  
      ]  
    },  
    "fb": {  
      "status": [  
        "1/2/4"  
      ],  
      "apower": [  
        "1/6/10"  
      ],  
      "current": [  
        "1/6/11"  
      ],  
      "voltage": [  
        "1/6/12"  
      ],  
      "ret_energy": [  
        "1/6/13"  
      ],  
      "aenergy": [  
        "1/6/14"  
      ]  
    }  
  }  
}
```

```
{  
  "id": 1,  
  "src": "shellypro1pm-ec62608a98a4",  
  "params": {  
    "rev": 36,  
    "config": {  
      "key": "switch:0",  
      "cmd": {  
        "control": [  
          "1/1/4"  
        ]  
      },  
      "fb": {  
        "status": [  
          "1/2/4"  
        ],  
        "apower": [  
          "1/6/10"  
        ],  
        "current": [  
          "1/6/11"  
        ],  
        "voltage": [  
          "1/6/12"  
        ],  
        "ret_energy": [  
          "1/6/13"  
        ],  
        "aenergy": [  
          "1/6/14"  
        ]  
      }  
    }  
  }  
}
```

```
{  
  "rev": 36,  
  "config": {  
    "key": "switch:0",  
    "cmd": {  
      "control": [  
        "1/1/4"  
      ]  
    },  
    "fb": {  
      "status": [  
        "1/2/4"  
      ],  
      "apower": [  
        "1/6/10"  
      ],  
      "current": [  
        "1/6/11"  
      ],  
      "voltage": [  
        "1/6/12"  
      ],  
      "ret_energy": [  
        "1/6/13"  
      ],  
      "aenergy": [  
        "1/6/14"  
      ]  
    }  
  }  
}
```

* KNX.SetComponentConfig HTTP GET Request
* KNX.SetComponentConfig Curl Request
* KNX.SetComponentConfig Mos Request

```
http://192.168.33.1/rpc/KNX.SetComponentConfig?key="switch:0"&config={}
```

```
curl -X POST -d '{"id":1,"method":"KNX.SetComponentConfig","params":{"key":"switch:0","config":{}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call KNX.SetComponentConfig '{"key":"switch:0","config":{}}'
```

#### Response

* KNX.GetComponentConfig HTTP GET Response
* KNX.GetComponentConfig Curl Response
* KNX.GetComponentConfig Mos Response

```
{  
  "rev": 13,  
  "restart_required": false  
}
```

```
{  
  "id": 1,  
  "src": "shellypro1pm-ec62608a98a4",  
  "params": {  
    "rev": 13,  
    "restart_required": false  
  }  
}
```

```
{  
  "rev": 13,  
  "restart_required": false  
}
```

* KNX.ListComponents HTTP GET Request
* KNX.ListComponents Curl Request
* KNX.ListComponents Mos Request

```
http://192.168.33.1/rpc/KNX.ListComponents?
```

```
curl -X POST -d '{"id":1,"method":"KNX.ListComponents","params":{}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call KNX.ListComponents '{}'
```

#### Response

* KNX.GetComponentConfig HTTP GET Response
* KNX.GetComponentConfig Curl Response
* KNX.GetComponentConfig Mos Response

```
{  
  "rev": 11,  
  "offset": 0,  
  "total": 3,  
  "components": [  
    {  
      "key": "input:0",  
      "mode": "btn_single_dim",  
      "sw_toggle": {  
        "fb_status": null  
      },  
      "btn_dual_dim": {  
        "fb_state": null,  
        "fb_dim": null,  
        "dir": "down",  
        "step": 1  
      },  
      "btn_single_dim": {  
        "fb_state": null,  
        "fb_dim": null,  
        "cmd_state": null,  
        "step": 1  
      },  
      "btn_normal": {  
        "command": "toggle",  
        "fb_state": null,  
        "cmd_state": null  
      },  
      "btn_extended": {  
        "cmd_state": null,  
        "single_push": {  
          "fb": null,  
          "type": "command",  
          "command": "none",  
          "percent": 0,  
          "ratio": 0,  
          "scene": 0  
        },  
        "double_push": {  
          "fb": null,  
          "type": "command",  
          "command": "none",  
          "percent": 0,  
          "ratio": 0,  
          "scene": 0  
        },  
        "triple_push": {  
          "fb": null,  
          "type": "command",  
          "command": "none",  
          "percent": 0,  
          "ratio": 0,  
          "scene": 0  
        },  
        "long_push": {  
          "fb": null,  
          "type": "command",  
          "command": "none",  
          "percent": 0,  
          "ratio": 0,  
          "scene": 0  
        }  
      }  
    },  
    {  
      "key": "input:1",  
      "mode": "btn_normal",  
      "sw_toggle": {  
        "fb_status": null  
      },  
      "btn_dual_dim": {  
        "fb_state": null,  
        "fb_dim": null,  
        "dir": "down",  
        "step": 1  
      },  
      "btn_single_dim": {  
        "fb_state": null,  
        "fb_dim": null,  
        "cmd_state": null,  
        "step": 1  
      },  
      "btn_normal": {  
        "command": "on",  
        "fb_state": [  
          "1/1/6"  
        ],  
        "cmd_state": null  
      },  
      "btn_extended": {  
        "cmd_state": null,  
        "single_push": {  
          "fb": null,  
          "type": "command",  
          "command": "toggle",  
          "percent": 0,  
          "ratio": 0,  
          "scene": 0  
        },  
        "double_push": {  
          "fb": null,  
          "type": "command",  
          "command": "toggle",  
          "percent": 0,  
          "ratio": 0,  
          "scene": 0  
        },  
        "triple_push": {  
          "fb": null,  
          "type": "command",  
          "command": "toggle",  
          "percent": 0,  
          "ratio": 0,  
          "scene": 0  
        },  
        "long_push": {  
          "fb": null,  
          "type": "command",  
          "command": "toggle",  
          "percent": 0,  
          "ratio": 0,  
          "scene": 0  
        }  
      }  
    },  
    {  
      "key": "switch:0",  
      "cmd": {  
        "control": [  
          "1/1/0"  
        ]  
      },  
      "fb": {  
        "status": [  
          "1/2/0"  
        ]  
      }  
    }  
  ]  
}
```

```
{  
  "id": 1,  
  "src": "shellypro1pm-ec62608a98a4",  
  "params": {  
    "rev": 11,  
    "offset": 0,  
    "total": 3,  
    "components": [  
      {  
        "key": "input:0",  
        "mode": "btn_single_dim",  
        "sw_toggle": {  
          "fb_status": null  
        },  
        "btn_dual_dim": {  
          "fb_state": null,  
          "fb_dim": null,  
          "dir": "down",  
          "step": 1  
        },  
        "btn_single_dim": {  
          "fb_state": null,  
          "fb_dim": null,  
          "cmd_state": null,  
          "step": 1  
        },  
        "btn_normal": {  
          "command": "toggle",  
          "fb_state": null,  
          "cmd_state": null  
        },  
        "btn_extended": {  
          "cmd_state": null,  
          "single_push": {  
            "fb": null,  
            "type": "command",  
            "command": "none",  
            "percent": 0,  
            "ratio": 0,  
            "scene": 0  
          },  
          "double_push": {  
            "fb": null,  
            "type": "command",  
            "command": "none",  
            "percent": 0,  
            "ratio": 0,  
            "scene": 0  
          },  
          "triple_push": {  
            "fb": null,  
            "type": "command",  
            "command": "none",  
            "percent": 0,  
            "ratio": 0,  
            "scene": 0  
          },  
          "long_push": {  
            "fb": null,  
            "type": "command",  
            "command": "none",  
            "percent": 0,  
            "ratio": 0,  
            "scene": 0  
          }  
        }  
      },  
      {  
        "key": "input:1",  
        "mode": "btn_normal",  
        "sw_toggle": {  
          "fb_status": null  
        },  
        "btn_dual_dim": {  
          "fb_state": null,  
          "fb_dim": null,  
          "dir": "down",  
          "step": 1  
        },  
        "btn_single_dim": {  
          "fb_state": null,  
          "fb_dim": null,  
          "cmd_state": null,  
          "step": 1  
        },  
        "btn_normal": {  
          "command": "on",  
          "fb_state": [  
            "1/1/6"  
          ],  
          "cmd_state": null  
        },  
        "btn_extended": {  
          "cmd_state": null,  
          "single_push": {  
            "fb": null,  
            "type": "command",  
            "command": "toggle",  
            "percent": 0,  
            "ratio": 0,  
            "scene": 0  
          },  
          "double_push": {  
            "fb": null,  
            "type": "command",  
            "command": "toggle",  
            "percent": 0,  
            "ratio": 0,  
            "scene": 0  
          },  
          "triple_push": {  
            "fb": null,  
            "type": "command",  
            "command": "toggle",  
            "percent": 0,  
            "ratio": 0,  
            "scene": 0  
          },  
          "long_push": {  
            "fb": null,  
            "type": "command",  
            "command": "toggle",  
            "percent": 0,  
            "ratio": 0,  
            "scene": 0  
          }  
        }  
      },  
      {  
        "key": "switch:0",  
        "cmd": {  
          "control": [  
            "1/1/0"  
          ]  
        },  
        "fb": {  
          "status": [  
            "1/2/0"  
          ]  
        }  
      }  
    ]  
  }  
}
```

```
{  
  "rev": 11,  
  "offset": 0,  
  "total": 3,  
  "components": [  
    {  
      "key": "input:0",  
      "mode": "btn_single_dim",  
      "sw_toggle": {  
        "fb_status": null  
      },  
      "btn_dual_dim": {  
        "fb_state": null,  
        "fb_dim": null,  
        "dir": "down",  
        "step": 1  
      },  
      "btn_single_dim": {  
        "fb_state": null,  
        "fb_dim": null,  
        "cmd_state": null,  
        "step": 1  
      },  
      "btn_normal": {  
        "command": "toggle",  
        "fb_state": null,  
        "cmd_state": null  
      },  
      "btn_extended": {  
        "cmd_state": null,  
        "single_push": {  
          "fb": null,  
          "type": "command",  
          "command": "none",  
          "percent": 0,  
          "ratio": 0,  
          "scene": 0  
        },  
        "double_push": {  
          "fb": null,  
          "type": "command",  
          "command": "none",  
          "percent": 0,  
          "ratio": 0,  
          "scene": 0  
        },  
        "triple_push": {  
          "fb": null,  
          "type": "command",  
          "command": "none",  
          "percent": 0,  
          "ratio": 0,  
          "scene": 0  
        },  
        "long_push": {  
          "fb": null,  
          "type": "command",  
          "command": "none",  
          "percent": 0,  
          "ratio": 0,  
          "scene": 0  
        }  
      }  
    },  
    {  
      "key": "input:1",  
      "mode": "btn_normal",  
      "sw_toggle": {  
        "fb_status": null  
      },  
      "btn_dual_dim": {  
        "fb_state": null,  
        "fb_dim": null,  
        "dir": "down",  
        "step": 1  
      },  
      "btn_single_dim": {  
        "fb_state": null,  
        "fb_dim": null,  
        "cmd_state": null,  
        "step": 1  
      },  
      "btn_normal": {  
        "command": "on",  
        "fb_state": [  
          "1/1/6"  
        ],  
        "cmd_state": null  
      },  
      "btn_extended": {  
        "cmd_state": null,  
        "single_push": {  
          "fb": null,  
          "type": "command",  
          "command": "toggle",  
          "percent": 0,  
          "ratio": 0,  
          "scene": 0  
        },  
        "double_push": {  
          "fb": null,  
          "type": "command",  
          "command": "toggle",  
          "percent": 0,  
          "ratio": 0,  
          "scene": 0  
        },  
        "triple_push": {  
          "fb": null,  
          "type": "command",  
          "command": "toggle",  
          "percent": 0,  
          "ratio": 0,  
          "scene": 0  
        },  
        "long_push": {  
          "fb": null,  
          "type": "command",  
          "command": "toggle",  
          "percent": 0,  
          "ratio": 0,  
          "scene": 0  
        }  
      }  
    },  
    {  
      "key": "switch:0",  
      "cmd": {  
        "control": [  
          "1/1/0"  
        ]  
      },  
      "fb": {  
        "status": [  
          "1/2/0"  
        ]  
      }  
    }  
  ]  
}
```

* [Overview](#overview)
* [Methods](#methods)
  + [KNX.GetConfig](#knxgetconfig)
  + [KNX.SetConfig](#knxsetconfig)
  + [KNX.GetStatus](#knxgetstatus)
  + [KNX.GetComponentConfig](#knxgetcomponentconfig)
  + [KNX.SetComponentConfig](#knxsetcomponentconfig)
  + [KNX.ListComponents](#knxlistcomponents)
* [Configuration](#configuration)
* [Status](#status)
* [Examples](#examples)
  + [KNX.GetConfig example](#knxgetconfig-example)
  + [KNX.SetConfig example](#knxsetconfig-example)
  + [KNX.GetStatus example](#knxgetstatus-example)
  + [KNX.GetComponentConfig example](#knxgetcomponentconfig-example)
  + [KNX.SetComponentConfig example](#knxsetcomponentconfig-example)
  + [KNX.ListComponents example](#knxlistcomponents-example)
