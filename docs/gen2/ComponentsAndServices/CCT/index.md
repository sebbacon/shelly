Version: 1.0

On this page

# CCT

The CCT component handles a dimmable light output with adjustable hues of white (cold/warm) and on/off control. It has night mode capability that can reduce brightness and color temperature in selected period of time. It uses `CCT` as RPC namespace and provides the methods:

* [`CCT.GetConfig`](#cctgetconfig-example) to obtain the component's [configuration](#configuration)
* [`CCT.SetConfig`](#cctsetconfig-example) to update the component's [configuration](#configuration)
* [`CCT.GetStatus`](#cctgetstatus-example) to obtain the component's [status](#status)
* [`CCT.Set`](#cctset) to control the output state, brightness level and color temperature level
* [`CCT.Toggle`](#ccttoggle) to toggle the output state
* [`CCT.DimUp`](#cctdimup) to dim up
* [`CCT.DimDown`](#cctdimdown) to dim down
* [`CCT.DimStop`](#cctdimstop) to stop dimming

CCT components are identified with `cct:<id>` in objects containing multiple component payloads.

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the CCT component instance |
| `config` | *object* | Configuration that the method takes |

*Find more about the config properties in [config section](#configuration)*

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the CCT component instance |

*Find the CCT.GetConfig response properties in [config section](#configuration)*

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the CCT component instance |

*Find more about the status response properties in [status section](#status)*

This method sets the output, brightness and color temperature level of the CCT component. It can be used to trigger [webhooks](/gen2/ComponentsAndServices/Webhook). More information about the events triggering webhooks available for this component can be found [below](#webhook-events).

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the CCT component instance. **Required** |
| `on` | *boolean* | True for light on, false otherwise. **Optional** |
| `brightness` | *number* | Brightness level **Optional** |
| `ct` | *number* | Color temperature level (in Kelvin) **Optional** |
| `transition_duration` | *number* | Transition time in seconds - time between change from current brightness level to desired brightness level and current color temperature level to desired color temperature level in request **Optional** |
| `toggle_after` | *number* | Optional flip-back timer in seconds. **Optional** |
| `offset` | *number* | Set current brightness level with applied offset. Can not be used together with `brightness`. Boundaries [-100, 100] **Optional** |

info

At least one of the `on`, `brightness` and `ct` parameters is required.

This method toggles the output state. It can be used to trigger [webhooks](/gen2/ComponentsAndServices/Webhook). More information about the events triggering webhooks available for this component can be found [below](#webhook-events).

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the CCT component instance. **Required** |

This method dims up the brightness level. Dimming stops with [CCT.DimStop](#cctdimstop).

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the CCT component instance. **Required** |
| `fade_rate` | *number* | Fade rate of the brightness level dimming. Range `[1,5]` where `5` is fastest, `1` is slowest. If not provided, value is defaulted to `button_fade_rate`. **Optional** |

This method dims down the brightness level. Dimming stops with [CCT.DimStop](#cctdimstop).

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the CCT component instance. **Required** |
| `fade_rate` | *number* | Fade rate of the brightness level dimming. Range `[1,5]` where `5` is fastest, `1` is slowest. If not provided, value is defaulted to `button_fade_rate`. **Optional** |

This method stops the dimming of the brightness level.

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the CCT component instance. **Required** |

Through this endpoint a light can be turned on/off with or without a timer, brightness and color temperature level can be changed also. This can be used to trigger [webhooks](/gen2/ComponentsAndServices/Webhook). More information about the events triggering webhooks available for this component can be found [below](#webhook-events).

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `turn` | *string* | Action to be executed. Range of values: `on`, `off`, `toggle`. **Required** |
| `timer` | *number* | A one-shot flip-back timer in seconds. |
| `brightness` | *number* | Brightness, 0..100 % |
| `temp` | *number* | Color temperature level (in Kelvin), accepted value is device specific. Default range for [DuoBulbG3](/gen2/Devices/Gen3/ShellyDuoBulbG3): `[2700, 6500]`. |
| `transition` | *number* | One-shot transition, 500..10800000 [ms] |

Received attributes:

| Property | Type | Description |
| --- | --- | --- |
| `ison` | *boolean* | True if the light is turned on, false otherwise |
| `brightness` | *number* | Brightness, 0..100 % |
| `temp` | *number* | Color temperature level (in Kelvin) |
| `transition` | *number* | One-shot transition, 500..10800000 [ms] |
| `has_timer` | *boolean* | True if the light is turned on, false otherwise |
| `timer_started_at` | *number* | Unix timestamp, start time of the timer (in UTC) |
| `timer_duration` | *number* | Duration of the timer in seconds |
| `timer_remaining` | *number* | Time remaining (in seconds) until the request is executed |
| `source` | *string* | Source of the last command, for example: `init`, `WS_in`, `http`, ... |

The configuration of the CCT component contains information about night mode settings, button presets and the timers of the chosen CCT instance. To Get/Set the configuration of the CCT component its `id` must be specified.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the CCT component instance |
| `name` | *string or null* | Name of the CCT instance |
| `initial_state` | *string* | Output state to set on power\_on. Range of values: `off`, `on`, `restore_last` |
| `auto_on` | *boolean* | True if the "Automatic ON" function is enabled, false otherwise |
| `auto_on_delay` | *number* | Seconds to pass until the component is switched back on |
| `auto_off` | *boolean* | True if the "Automatic OFF" function is enabled, false otherwise |
| `auto_off_delay` | *number* | Seconds to pass until the component is switched back off |
| `transition_duration` | *number* | Transition time (in seconds) - time to change from 0% to 100% of brightness (if applicable) |
| `min_brightness_on_toggle` | *number* | Brightness level (in percent) applied when there is a toggle and current brightness is lower than `min_brightness_on_toggle`. |
| `night_mode.enable` | *boolean* | Enable or disable night mode |
| `night_mode.brightness` | *number or null* | Brightness level limit when night mode is active. `null` overrides `night_mode.brightness` with current brightness when night mode starts. Default value `50`. |
| `night_mode.ct` | *number or null* | Color temperature level limit (in Kelvin) when night mode is active. `null` overrides `night_mode.ct` value with current `ct` value when night mode starts. Default value: `50%` of `ct_range`. For [DuoBulbG3](/gen2/Devices/Gen3/ShellyDuoBulbG3): `4600` |
| `night_mode.active_between` | *array* | Containing 2 elements of type string, the first element indicates the start of the period during which the night mode will be active, the second indicates the end of that period. Both start and end are strings in the format HH:MM, where HH and MM are hours and minutes with optinal leading zeros |
| `button_fade_rate` | *number* | Controls how quickly the output level changes while a button is held down for dimming (if applicable). Default value `3`. Range `[1,5]` where `5` is fastest, `1` is slowest |
| `button_presets` | *object* | Button presets config (if applicable)   | Property | Type | Description | | --- | --- | --- | | `button_doublepush` | *object* | `null` disables `button_doublepush` preset   | Property | Type | Description | | --- | --- | --- | | `brightness` | *number or null* | Brightness level (in percent) set on double click (if applicable). `null` overrides `brightness` with current brightness when preset is applied. Default: `100` | | `ct` | *number or null* | Color temperature level (in Kelvin) set on double click (if applicable). `null` overrides `ct` with current ct when preset is applied. Default: `max` setting of `ct_range` (device specific) | | |
| `range_map` | *array or null* | Remaps output 0%-100% range to values in array (if applicable). First value in array is `min` setting, second value is `max` setting. Array elements are of type number. Accepted range for values is from 0% to 100%. Default values are `[0, 100]`. `max` must be greater than `min`. |
| `ct_range` | *array or null* | Sets the color temperature operating range in Kelvin (if applicable). First value in array is `min` setting, second value is `max` setting. Array elements are of type number. Accepted range for values is from 1000K to 10000K. Default values are device specific. Default values for [DuoBulbG3](/gen2/Devices/Gen3/ShellyDuoBulbG3): `[2700, 6500]`. `max` must be greater than `min`. |
| `current_limit` | *number* | Limit (in Amperes) over which overcurrent condition occurs (shown if applicable). For specific devices applies for color channels, not CCT component |
| `power_limit` | *number* | Limit (in Watts) over which overpower condition occurs (shown if applicable) |
| `voltage_limit` | *number* | Limit (in Volts) over which overvoltage condition occurs (shown if applicable) |

The status of the CCT component contains information about the brightness level, color temperature level and the output state of the CCT instance. To obtain the status of the CCT component its `id` must be specified.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the CCT component instance |
| `source` | *string* | Source of the last command, for example: `init`, `WS_in`, `http`, ... |
| `output` | *boolean* | True if the output channel is currently on, false otherwise |
| `brightness` | *number* | Current brightness level (in percent) |
| `ct` | *number* | Current color temperature level (in Kelvin) |
| `timer_started_at` | *number* | Unix timestamp, start time of the timer (in UTC) (shown if the timer is triggered) |
| `timer_duration` | *number* | Duration of the timer in seconds (shown if the timer is triggered) |
| `transition` | *object* | Information about the transition (shown if transition is triggered)   | Property | Type | Description | | --- | --- | --- | | `target.output` | *boolean* | True if the output channel becomes on, false otherwise | | `target.brightness` | *number* | Brightness level (in percent) | | `target.ct` | *number* | Color temperature level (in Kelvin) | | `started_at` | *number* | Unix timestamp, start time of the transition (in UTC) | | `duration` | *number* | Duration of the transition in seconds | |
| `temperature` | *object* | Information about the temperature (if applicable)   | Property | Type | Description | | --- | --- | --- | | `tC` | *number or null* | Temperature in Celsius (`null` if temperature is out of the measurement range) | | `tF` | *number or null* | Temperature in Fahrenheit (`null` if temperature is out of the measurement range) | |
| `apower` | *number* | Last measured instantaneous active power (in Watts) delivered to the attached load (shown if applicable) |
| `voltage` | *number* | Last measured voltage in Volts (shown if applicable) |
| `current` | *number* | Last measured current in Amperes (shown if applicable) |
| `errors` | *array of type string* | Error conditions occurred. May contain `overtemp`, (shown if at least one error is present) |

Currently, there are two events related to the CCT component that can trigger webhooks:

* `cct.on` - produced when the light changes its state from `off` to `on`
* `cct.off` - produced when the light changes its state from `on` to `off`

* CCT.SetConfig HTTP GET Request
* CCT.SetConfig Curl Request
* CCT.SetConfig Mos Request

```
http://192.168.33.1/rpc/CCT.SetConfig?id=0&config={"name":"CCT0"}
```

```
curl -X POST -d '{"id":1,"method":"CCT.SetConfig","params":{"id":0,"config":{"name":"CCT0"}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call CCT.SetConfig '{"id":0,"config":{"name":"CCT0"}}'
```

#### Response

* CCT.SetConfig HTTP GET Response
* CCT.SetConfig Curl Response
* CCT.SetConfig Mos Response

```
null
```

```
{  
  "id": 1,  
  "src": "shellyduobulbg3-30839809eac0",  
  "params": null  
}
```

```
null
```

* CCT.GetConfig HTTP GET Request
* CCT.GetConfig Curl Request
* CCT.GetConfig Mos Request

```
http://192.168.33.1/rpc/CCT.GetConfig?id=0
```

```
curl -X POST -d '{"id":1,"method":"CCT.GetConfig","params":{"id":0}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call CCT.GetConfig '{"id":0}'
```

#### Response

* CCT.GetConfig HTTP GET Response
* CCT.GetConfig Curl Response
* CCT.GetConfig Mos Response

```
{  
  "id": 0,  
  "name": null,  
  "initial_state": "restore_last",  
  "auto_on": true,  
  "auto_on_delay": 60,  
  "auto_off": true,  
  "auto_off_delay": 60,  
  "transition_duration": 3,  
  "min_brightness_on_toggle": 3,  
  "button_presets": {  
    "button_doublepush": {  
      "brightness": 100,  
      "ct": 6500  
    }  
  },  
  "night_mode": {  
    "enable": true,  
    "brightness": 50,  
    "ct": 4600,  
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
  "src": "shellyduobulbg3-30839809eac0",  
  "params": {  
    "id": 0,  
    "name": null,  
    "initial_state": "restore_last",  
    "auto_on": true,  
    "auto_on_delay": 60,  
    "auto_off": true,  
    "auto_off_delay": 60,  
    "transition_duration": 3,  
    "min_brightness_on_toggle": 3,  
    "button_presets": {  
      "button_doublepush": {  
        "brightness": 100,  
        "ct": 6500  
      }  
    },  
    "night_mode": {  
      "enable": true,  
      "brightness": 50,  
      "ct": 4600,  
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
  "transition_duration": 3,  
  "min_brightness_on_toggle": 3,  
  "button_presets": {  
    "button_doublepush": {  
      "brightness": 100,  
      "ct": 6500  
    }  
  },  
  "night_mode": {  
    "enable": true,  
    "brightness": 50,  
    "ct": 4600,  
    "active_between": [  
      "21:45",  
      "05:30"  
    ]  
  }  
}
```

* CCT.GetStatus HTTP GET Request
* CCT.GetStatus Curl Request
* CCT.GetStatus Mos Request

```
http://192.168.33.1/rpc/CCT.GetStatus?id=0
```

```
curl -X POST -d '{"id":1,"method":"CCT.GetStatus","params":{"id":0}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call CCT.GetStatus '{"id":0}'
```

#### Response

* CCT.GetStatus HTTP GET Response
* CCT.GetStatus Curl Response
* CCT.GetStatus Mos Response

```
{  
  "id": 0,  
  "source": "timer",  
  "output": false,  
  "brightness": 50,  
  "ct": 4600,  
  "timer_started_at": 1626942399.36,  
  "timer_duration": 60,  
  "transition": {  
    "target": {  
      "output": true,  
      "brightness": 100,  
      "ct": 6500  
    },  
    "started_at": 1626942399.36,  
    "duration": 20  
  }  
}
```

```
{  
  "id": 1,  
  "src": "shellyduobulbg3-30839809eac0",  
  "params": {  
    "id": 0,  
    "source": "timer",  
    "output": false,  
    "brightness": 50,  
    "ct": 4600,  
    "timer_started_at": 1626942399.36,  
    "timer_duration": 60,  
    "transition": {  
      "target": {  
        "output": true,  
        "brightness": 100,  
        "ct": 6500  
      },  
      "started_at": 1626942399.36,  
      "duration": 20  
    }  
  }  
}
```

```
{  
  "id": 0,  
  "source": "timer",  
  "output": false,  
  "brightness": 50,  
  "ct": 4600,  
  "timer_started_at": 1626942399.36,  
  "timer_duration": 60,  
  "transition": {  
    "target": {  
      "output": true,  
      "brightness": 100,  
      "ct": 6500  
    },  
    "started_at": 1626942399.36,  
    "duration": 20  
  }  
}
```

* CCT.Set HTTP GET Request
* CCT.Set Curl Request
* CCT.Set Mos Request

```
http://192.168.33.1/rpc/CCT.Set?id=0&on=true&brightness=50&ct=4600&transition_duration=20
```

```
curl -X POST -d '{"id":1,"method":"CCT.Set","params":{"id":0,"on":true,"brightness":50,"ct":4600,"transition_duration":20}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call CCT.Set '{"id":0,"on":true,"brightness":50,"ct":4600,"transition_duration":20}'
```

#### Response

* CCT.Set HTTP GET Response
* CCT.Set Curl Response
* CCT.Set Mos Response

```
null
```

```
{  
  "id": 1,  
  "src": "shellyduobulbg3-30839809eac0",  
  "params": null  
}
```

```
null
```

* CCT.Toggle HTTP GET Request
* CCT.Toggle Curl Request
* CCT.Toggle Mos Request

```
http://192.168.33.1/rpc/CCT.Toggle?id=0
```

```
curl -X POST -d '{"id":1,"method":"CCT.Toggle","params":{"id":0}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call CCT.Toggle '{"id":0}'
```

#### Response

* CCT.Toggle HTTP GET Response
* CCT.Toggle Curl Response
* CCT.Toggle Mos Response

```
null
```

```
{  
  "id": 1,  
  "src": "shellyduobulbg3-30839809eac0",  
  "params": null  
}
```

```
null
```

* CCT.DimUp HTTP GET Request
* CCT.DimUp Curl Request
* CCT.DimUp Mos Request

```
http://192.168.33.1/rpc/CCT.DimUp?id=0&fade_rate=3
```

```
curl -X POST -d '{"id":1,"method":"CCT.DimUp","params":{"id":0,"fade_rate":3}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call CCT.DimUp '{"id":0,"fade_rate":3}'
```

#### Response

* CCT.DimUp HTTP GET Response
* CCT.DimUp Curl Response
* CCT.DimUp Mos Response

```
null
```

```
{  
  "id": 1,  
  "src": "shellyduobulbg3-30839809eac0",  
  "params": null  
}
```

```
null
```

* CCT.DimDown HTTP GET Request
* CCT.DimDown Curl Request
* CCT.DimDown Mos Request

```
http://192.168.33.1/rpc/CCT.DimDown?id=0&fade_rate=3
```

```
curl -X POST -d '{"id":1,"method":"CCT.DimDown","params":{"id":0,"fade_rate":3}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call CCT.DimDown '{"id":0,"fade_rate":3}'
```

#### Response

* CCT.DimDown HTTP GET Response
* CCT.DimDown Curl Response
* CCT.DimDown Mos Response

```
null
```

```
{  
  "id": 1,  
  "src": "shellyduobulbg3-30839809eac0",  
  "params": null  
}
```

```
null
```

* CCT.DimStop HTTP GET Request
* CCT.DimStop Curl Request
* CCT.DimStop Mos Request

```
http://192.168.33.1/rpc/CCT.DimStop?id=0
```

```
curl -X POST -d '{"id":1,"method":"CCT.DimStop","params":{"id":0}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call CCT.DimStop '{"id":0}'
```

#### Response

* CCT.DimStop HTTP GET Response
* CCT.DimStop Curl Response
* CCT.DimStop Mos Response

```
null
```

```
{  
  "id": 1,  
  "src": "shellyduobulbg3-30839809eac0",  
  "params": null  
}
```

```
null
```

> *Example:*
>
> ```
> curl http://${SHELLY}/cct/0?turn=on
> ```

> *Example:*
>
> ```
> {  
>   "ison": true,  
>   "brightness": 100,  
>   "temp": 4600,  
>   "transition": 10,  
>   "has_timer": true,  
>   "timer_started_at": 258,  
>   "timer_duration": 10,  
>   "timer_remaining": 1.98,  
>   "source": "http"  
> }
> ```

* [Methods:](#methods)
  + [CCT.SetConfig](#cctsetconfig)
  + [CCT.GetConfig](#cctgetconfig)
  + [CCT.GetStatus](#cctgetstatus)
  + [CCT.Set](#cctset)
  + [CCT.Toggle](#ccttoggle)
  + [CCT.DimUp](#cctdimup)
  + [CCT.DimDown](#cctdimdown)
  + [CCT.DimStop](#cctdimstop)
* [HTTP Endpoint: /cct/`id`](#http-endpoint-cctid)
* [Configuration](#configuration)
* [Status](#status)
* [Webhook Events](#webhook-events)
* [Examples](#examples)
  + [CCT.SetConfig example](#cctsetconfig-example)
  + [CCT.GetConfig example](#cctgetconfig-example)
  + [CCT.GetStatus example](#cctgetstatus-example)
  + [CCT.Set example](#cctset-example)
  + [CCT.Toggle example](#ccttoggle-example)
  + [CCT.DimUp example](#cctdimup-example)
  + [CCT.DimDown example](#cctdimdown-example)
  + [CCT.DimStop example](#cctdimstop-example)
  + [HTTP Endpoint example](#http-endpoint-example)
