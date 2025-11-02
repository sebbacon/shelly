This is documentation for Shelly Technical Documentation **0.14**, which is no longer actively maintained.

For up-to-date documentation, see the **[latest version](/gen2/ComponentsAndServices/Light)** (1.0).

Version: 0.14

On this page

# Light

The Light component handles a dimmable light output with additional on/off control. It has night mode capability that can reduce brightness in selected period of time. It uses `Light` as RPC namespace and provides the methods:

* [`Light.GetConfig`](#lightgetconfig-example) to obtain the component's [configuration](#configuration)
* [`Light.SetConfig`](#lightsetconfig-example) to update the component's [configuration](#configuration)
* [`Light.GetStatus`](#lightgetstatus-example) to obtain the component's [status](#status)
* [`Light.Set`](#lightset) to control the output state and brightness level
* [`Light.Toggle`](#lighttoggle) to toggle the output state

Light components are identified with `light:<id>` in objects containing multiple component payloads.

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the Light component instance |
| `config` | *object* | Configuration that the method takes |

*Find more about the config properties in [config section](#configuration)*

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the Light component instance |

*Find the Light.GetConfig response properties in [config section](#configuration)*

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the Light component instance |

*Find more about the status response properties in [status section](#status)*

This method sets the output and brightness level of the Light component. It can be used to trigger [webhooks](/gen2/0.14/ComponentsAndServices/Webhook). More information about the events triggering webhooks available for this component can be found [below](#webhook-events).

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the Light component instance. **Required** |
| `on` | *boolean* | True for light on, false otherwise. **Optional** |
| `brightness` | *number* | Brightness level **Optional** |
| `toggle_after` | *number* | Optional flip-back timer in seconds. **Optional** |

info

At least one of the `on` and `brightness` parameters is required.

This method toggles the output state. It can be used to trigger [webhooks](/gen2/0.14/ComponentsAndServices/Webhook). More information about the events triggering webhooks available for this component can be found [below](#webhook-events).

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the Light component instance. **Required** |

Through this endpoint a light can be turned on/off with or without a timer, brightness can be changed also. This can be used to trigger [webhooks](/gen2/0.14/ComponentsAndServices/Webhook). More information about the events triggering webhooks available for this component can be found [below](#webhook-events).

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `turn` | *string* | Action to be executed. Range of values: `on`, `off`, `toggle`. **Required** |
| `timer` | *number* | A one-shot flip-back timer in seconds. |
| `brightness` | *number* | Brightness, 0..100 % |
| `transition` | *number* | One-shot transition, 0..10800000 [ms] |

Received attributes:

| Property | Type | Description |
| --- | --- | --- |
| `ison` | *boolean* | True if the light is turned on, false otherwise |
| `brightness` | *number* | Brightness, 0..100 % |
| `transition` | *number* | One-shot transition, 0..10800000 [ms] |
| `has_timer` | *boolean* | True if the light is turned on, false otherwise |
| `timer_started_at` | *number* | Unix timestamp, start time of the timer (in UTC) |
| `timer_duration` | *number* | Duration of the timer in seconds |
| `timer_remaining` | *number* | Time remaining (in seconds) until the request is executed |
| `source` | *string* | Source of the last command, for example: `init`, `WS_in`, `http`, ... |

The configuration of the Light component contains information about night mode settings, default brightness level and the timers of the chosen light instance. To Get/Set the configuration of the Light component its `id` must be specified.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the Light component instance |
| `name` | *string or null* | Name of the light instance |
| `initial_state` | *string* | Output state to set on power\_on. Range of values: `off`, `on`, `restore_last` |
| `auto_on` | *boolean* | True if the "Automatic ON" function is enabled, false otherwise |
| `auto_on_delay` | *number* | Seconds to pass until the component is switched back on |
| `auto_off` | *boolean* | True if the "Automatic OFF" function is enabled, false otherwise |
| `auto_off_delay` | *number* | Seconds to pass until the component is switched back off |
| `default.brightness` | *number* | Brightness level (in percent) after power on |
| `min_brightness_on_toggle` | *number* | Brightness level (in percent) applied when there is a toggle and current brightness is 0. |
| `night_mode.enable` | *boolean* | Enable or disable night mode |
| `night_mode.brightness` | *number* | Brightness level limit when night mode is active |
| `night_mode.active_between` | *array* | Containing 2 elements of type string, the first element indicates the start of the period during which the night mode will be active, the second indicates the end of that period. Both start and end are strings in the format HH:MM, where HH and MM are hours and minutes with optinal leading zeros |

The status of the Light component contains information about the brightness level and output state of the light instance. To obtain the status of the Light component its `id` must be specified.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the Light component instance |
| `source` | *string* | Source of the last command, for example: `init`, `WS_in`, `http`, ... |
| `output` | *boolean* | True if the output channel is currently on, false otherwise |
| `brightness` | *number* | Current brightness level (in percent) |
| `timer_started_at` | *number* | Unix timestamp, start time of the timer (in UTC) (shown if the timer is triggered) |
| `timer_duration` | *number* | Duration of the timer in seconds (shown if the timer is triggered) |

Currently, there are two events related to the Light component that can trigger webhooks:

* `light.on` - produced when the light changes its state from `off` to `on`
* `light.off` - produced when the light changes its state from `on` to `off`

* Light.SetConfig HTTP GET Request
* Light.SetConfig Curl Request
* Light.SetConfig Mos Request

```
http://192.168.33.1/rpc/Light.SetConfig?id=0&config={"name":"Light0"}
```

```
curl -X POST -d '{"id":1,"method":"Light.SetConfig","params":{"id":0,"config":{"name":"Light0"}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Light.SetConfig '{"id":0,"config":{"name":"Light0"}}'
```

#### Response

* Light.SetConfig HTTP GET Response
* Light.SetConfig Curl Response
* Light.SetConfig Mos Response

```
null
```

```
{  
  "id": 1,  
  "src": "shellypluswdus-30839809eac0",  
  "params": null  
}
```

```
null
```

* Light.GetConfig HTTP GET Request
* Light.GetConfig Curl Request
* Light.GetConfig Mos Request

```
http://192.168.33.1/rpc/Light.GetConfig?id=0
```

```
curl -X POST -d '{"id":1,"method":"Light.GetConfig","params":{"id":0}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Light.GetConfig '{"id":0}'
```

#### Response

* Light.GetConfig HTTP GET Response
* Light.GetConfig Curl Response
* Light.GetConfig Mos Response

```
{  
  "id": 0,  
  "name": null,  
  "initial_state": "restore_last",  
  "auto_on": true,  
  "auto_on_delay": 60,  
  "auto_off": true,  
  "auto_off_delay": 60,  
  "default": {  
    "brightness": 100  
  },  
  "min_brightness_on_toggle": 3,  
  "night_mode": {  
    "enable": true,  
    "brightness": 15,  
    "active_between": [  
      "21:45",  
      "05:30"  
    ]  
  }  
}
```

```
{  
  "id": 1,  
  "src": "shellypluswdus-30839809eac0",  
  "params": {  
    "id": 0,  
    "name": null,  
    "initial_state": "restore_last",  
    "auto_on": true,  
    "auto_on_delay": 60,  
    "auto_off": true,  
    "auto_off_delay": 60,  
    "default": {  
      "brightness": 100  
    },  
    "min_brightness_on_toggle": 3,  
    "night_mode": {  
      "enable": true,  
      "brightness": 15,  
      "active_between": [  
        "21:45",  
        "05:30"  
      ]  
    }  
  }  
}
```

```
{  
  "id": 0,  
  "name": null,  
  "initial_state": "restore_last",  
  "auto_on": true,  
  "auto_on_delay": 60,  
  "auto_off": true,  
  "auto_off_delay": 60,  
  "default": {  
    "brightness": 100  
  },  
  "min_brightness_on_toggle": 3,  
  "night_mode": {  
    "enable": true,  
    "brightness": 15,  
    "active_between": [  
      "21:45",  
      "05:30"  
    ]  
  }  
}
```

* Light.GetStatus HTTP GET Request
* Light.GetStatus Curl Request
* Light.GetStatus Mos Request

```
http://192.168.33.1/rpc/Light.GetStatus?id=0
```

```
curl -X POST -d '{"id":1,"method":"Light.GetStatus","params":{"id":0}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Light.GetStatus '{"id":0}'
```

#### Response

* Light.GetStatus HTTP GET Response
* Light.GetStatus Curl Response
* Light.GetStatus Mos Response

```
{  
  "id": 0,  
  "source": "timer",  
  "output": false,  
  "brightness": 50,  
  "timer_started_at": 1626942399.36,  
  "timer_duration": 60  
}
```

```
{  
  "id": 1,  
  "src": "shellypluswdus-30839809eac0",  
  "params": {  
    "id": 0,  
    "source": "timer",  
    "output": false,  
    "brightness": 50,  
    "timer_started_at": 1626942399.36,  
    "timer_duration": 60  
  }  
}
```

```
{  
  "id": 0,  
  "source": "timer",  
  "output": false,  
  "brightness": 50,  
  "timer_started_at": 1626942399.36,  
  "timer_duration": 60  
}
```

* Light.Set HTTP GET Request
* Light.Set Curl Request
* Light.Set Mos Request

```
http://192.168.33.1/rpc/Light.Set?id=0&on=true&brightness=50
```

```
curl -X POST -d '{"id":1,"method":"Light.Set","params":{"id":0,"on":true,"brightness":50}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Light.Set '{"id":0,"on":true,"brightness":50}'
```

#### Response

* Light.Set HTTP GET Response
* Light.Set Curl Response
* Light.Set Mos Response

```
null
```

```
{  
  "id": 1,  
  "src": "shellypluswdus-30839809eac0",  
  "params": null  
}
```

```
null
```

* Light.Toggle HTTP GET Request
* Light.Toggle Curl Request
* Light.Toggle Mos Request

```
http://192.168.33.1/rpc/Light.Toggle?id=0
```

```
curl -X POST -d '{"id":1,"method":"Light.Toggle","params":{"id":0}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Light.Toggle '{"id":0}'
```

#### Response

* Light.Toggle HTTP GET Response
* Light.Toggle Curl Response
* Light.Toggle Mos Response

```
null
```

```
{  
  "id": 1,  
  "src": "shellypluswdus-30839809eac0",  
  "params": null  
}
```

```
null
```

> *Example:*
>
> ```
> curl http://${SHELLY}/light/0?turn=on
> ```

> *Example:*
>
> ```
> {  
>   "ison": true,  
>   "brightness": 100,  
>   "transition": 10,  
>   "has_timer": true,  
>   "timer_started_at": 258,  
>   "timer_duration": 10,  
>   "timer_remaining": 1.98,  
>   "source": "http"  
> }
> ```

* [Methods:](#methods)
  + [Light.SetConfig](#lightsetconfig)
  + [Light.GetConfig](#lightgetconfig)
  + [Light.GetStatus](#lightgetstatus)
  + [Light.Set](#lightset)
  + [Light.Toggle](#lighttoggle)
* [HTTP Endpoint: /light/`id`](#http-endpoint-lightid)
* [Configuration](#configuration)
* [Status](#status)
* [Webhook Events](#webhook-events)
* [Examples](#examples)
  + [Light.SetConfig example](#lightsetconfig-example)
  + [Light.GetConfig example](#lightgetconfig-example)
  + [Light.GetStatus example](#lightgetstatus-example)
  + [Light.Set example](#lightset-example)
  + [Light.Toggle example](#lighttoggle-example)
  + [HTTP Endpoint example](#http-endpoint-example)
