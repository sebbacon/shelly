Version: 1.0

On this page

# Input

The Input component handles the external digital or analog input terminals of a device. Input components are identified with `input:<id>` in objects containing multiple component payloads. Inputs can trigger webhooks, control switches and optionally perform factory reset.

Inputs can support one of three modes:

* Digital inputs sense discrete HIGH / LOW input states and can be configured to work with attached momentary buttons or toggle switches.
* Analog inputs can be configured to work as discrete inputs, but also support reading the analog value of the input, represented as a range between 0 and 100 %. Whether an input is analog capable is reflected on the page of each device model.
* Counter inputs report accumulated counts and frequency

The Input component uses `Input` as the RPC namespace and implements the minimal component interface:

* [`Input.GetConfig`](#inputgetconfig-example) to obtain the component's [configuration](#configuration)
* [`Input.SetConfig`](#inputsetconfig-example) to update the component's [configuration](#configuration)
* [`Input.GetStatus`](#inputgetstatus-example) to obtain the component's [status](#status)
* [`Input.ResetCounters`](#inputresetcounters-example) to reset component's energy counters (if applicable)
* [`Input.Trigger`](#inputtrigger-example) to emit input events on demand without actual change on the physical inputs (**only for type `button`**) **Only available for [PlusI4 and PlusI4 DC](/gen2/Devices/Gen2/ShellyPlusI4), [I4 Gen3 and I4 DC Gen3](/gen2/Devices/Gen3/ShellyI4G3)**

note

Factory reset by input is a way to roll back any changes made to the device and return it to its factory configuration.
This action is possible only in the first 60 seconds after boot. The user should toggle the input 5 times and the device will be reset to its factory settings.
Factory reset can also be done using an [RPC call](/gen2/ComponentsAndServices/Shelly#shellyfactoryreset).

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the Input component instance |
| `config` | *object* | Configuration that the method takes |

*Find more about the config properties in [config section](#configuration)*

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the Input component instance |

*Find the Input.GetConfig response properties in [config section](#configuration)*

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the Input component instance |

*Find more about the status response properties in [status section](#status)*

| Property | Type | Description |
| --- | --- | --- |
| `expr` | *string* | JS expression to evaluate |
| `inputs` | *array* | Input values on which to apply `expr`. Elements are allowed to be `null`. Maximum of 5 input values are accepted. |

`results` or error if any of the request parameters is missing or of the wrong type

| Property | Type | Description |
| --- | --- | --- |
| `results` | *array* | Array of 2-tuples, each containing an input and an output value: `[input, output]`. Input values are those from the request, but after processing into a number internally and back to a string. Outputs are corresponding results of the evaluated expression, and can be `null`. If the JS interpreter fails to parse or evaluate the expression a third element is added to the array, so it becomes `[input, output, error message]` |

This method resets associated counters (if applicable).

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the Input component instance. **Required** |
| `type` | *array of strings* | Array of strings, selects which counter to reset **Optional** |

note

If no 'type' is provided, the method will reset all available counters.

Attributes in the result:

| Property | Type | Description |
| --- | --- | --- |
| `counts` | *object* | Information about the input counter prior to reset (shown if applicable)   | Property | Type | Description | | --- | --- | --- | | `total` | *number* | Last total counter value | |

note

**Only available for [PlusI4 and PlusI4 DC](/gen2/Devices/Gen2/ShellyPlusI4), [I4 Gen3 and I4 DC Gen3](/gen2/Devices/Gen3/ShellyI4G3)**

Emit input events on demand without actual change on the physical inputs (**only for type `button`**)

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the Input component instance. **Required** |
| `event_type` | *string* | Event to be emitted, one of: `btn_down`, `btn_up`, `single_push`, `double_push`, `triple_push` and `long_push` **Required** |

`null` on success or error if any of the request parameters is missing, wrong or `type` is different from `button`

The configuration of the Input component contains information about the type, invert, and factory reset settings of the chosen input instance. To Get/Set the configuration of the Input component its `id` must be specified.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the Input component instance |
| `name` | *string or null* | Name of the input instance |
| `type` | *string* | Type of associated input. Range of values `switch`, `button`, `analog`, `count` (only if applicable). |
| `enable` | *boolean* | Global enable flag. When disabled, the input instance doesn't emit any events and reports status properties as `null`. Applies for all input `type`s |
| `invert` | *boolean* | **(only for type `switch`, `button`, `analog`)** True if the logical state of the associated input is inverted, false otherwise. ***For the change to be applied, the physical switch has to be toggled once after `invert` is set.*** For type `analog` inverts percent range - 100% becomes 0% and 0% becomes 100% |
| `factory_reset` | *boolean* | **(only for type `switch`, `button`)** True if input-triggered factory reset option is enabled, false otherwise (shown if applicable) |
| `report_thr` | *number* | **(only for type `analog`)** Analog input report threshold in percent. The accepted range is device-specific, default [1.0..50.0]% unless specified otherwise |
| `range_map` | *array or null* | **(only for type `analog`)** Remaps 0%-100% range to values in array. The first value in the array is the `min` setting, and the second value is the `max` setting. Array elements are of type number. Float values are supported. The accepted range for values is from 0% to 100%. Default values are `[0, 100]`. `max` must be greater than `min`. Equality is supported. |
| `range` | *number* | **(only for type `analog`)** Analog input range, which is device-specific. See the table below. |
| `xpercent` | *object* | **(only for type `analog`)** Value transformation config for `status.percent`   | Property | Type | Description | | --- | --- | --- | | `expr` | *string or null* | JS expression containing `x`, where `x` is the raw value to be transformed (`status.percent`), for example `"x+1"`. Accepted range: `null` or `[0..100]` chars. Both `null` and `""` mean value transformation is disabled. | | `unit` | *string or null* | Unit of the transformed value (`status.xpercent`), for example, "m/s". Accepted range: `null` or `[0..20]` chars. Both `null` and `""` mean value transformation is disabled. | |
| `count_rep_thr` | *number* | **(only for type `count`)** Counts report threshold in number of pulses. Accepted range [1 - 2147483647] |
| `freq_window` | *number* | **(only for type `count`)** Reference time in seconds for base of frequency measurement. Accepted range [1 - 3600] |
| `freq_rep_thr` | *number* | **(only for type `count`)** Frequency report threshold in percent. Accepted range [0 - 10000] |
| `xcounts` | *object* | **(only for type `count`)** Value transformation config for `status.counts.total` and `status.counts.by_minute`   | Property | Type | Description | | --- | --- | --- | | `expr` | *string or null* | JS expression containing `x`, where `x` is the raw value to be transformed (`status.counts.total` and `status.counts.by_minute`), for example `"x+1"`. Accepted range: `null` or `[0..100]` chars. Both `null` and `""` mean value transformation is disabled. | | `unit` | *string or null* | Unit of the transformed values (`status.counts.xtotal` and `status.counts.xby_minute`), for example, "m/s". Accepted range: `null` or `[0..20]` chars. Both `null` and `""` mean value transformation is disabled. | |
| `xfreq` | *object* | **(only for type `count`)** Value transformation config for `status.freq`   | Property | Type | Description | | --- | --- | --- | | `expr` | *string or null* | JS expression containing `x`, where `x` is the raw value to be transformed (`status.freq`), for example `"x+1"`. Accepted range: `null` or `[0..100]` chars. Both `null` and `""` mean value transformation is disabled. | | `unit` | *string or null* | Unit of the transformed value (`status.xfreq`), for example, "m/s". Accepted range: `null` or `[0..20]` chars. Both `null` and `""` mean value transformation is disabled. | |

Valid `range` values depend on the device.

| range | 0 | 1 |
| --- | --- | --- |
| [PlusUni](/gen2/Devices/Gen2/ShellyPlusUni) | 0-15VDC (default) | 0-30VDC |

The status of the Input component contains information about the state of the chosen input instance. To obtain the status of the Input component its `id` must be specified.

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the Input component instance |
| `state` | *boolean or null* | **(only for type `switch`, `button`)** State of the input (`null` if the input instance is stateless, i.e. for type `button`) |
| `percent` | *number or null* | **(only for type `analog`)** Analog value in percent (`null` if the valid value could not be obtained) |
| `xpercent` | *number or null* | **(only for type `analog`)** `percent` transformed with `config.xpercent.expr`. Present only when both `config.xpercent.expr` and `config.xpercent.unit` are set to non-empty values. `null` if `config.xpercent.expr` can not be evaluated. |
| `counts` | *object* | **(only for type `count`)** Information about the counted pulses.   | Property | Type | Description | | --- | --- | --- | | `total` | *number* | Total pulses counted. | | `xtotal` | *number or null* | `total` transformed with `config.xcounts.expr`. Present only when both `config.xcounts.expr` and `config.xcounts.unit` are set to non-empty values. `null` if `config.xcounts.expr` can not be evaluated. | | `by_minute` | *array of type number* | Pulse counts for the last three complete minutes. The 0-th element indicates the counts accumulated during the minute preceding `minute_ts`. Present only if the device clock is synced. | | `xby_minute` | *number or null* | `by_minute` values transformed with `config.xcounts.expr`. Present only when both `config.xcounts.expr` and `config.xcounts.unit` is set to non-empty values and the device clock is synced. `null` if `config.xcounts.expr` can not be evaluated. | | `minute_ts` | *number* | Unix timestamp marking the start of the current minute (in UTC). | |
| `freq` | *number* | **(only for type `count`)** Measured frequency in Hz. Determined at every elapsed `freq_window` period. |
| `xfreq` | *number or null* | **(only for type `count`)** `freq` transformed with `config.xfreq.expr`. Present only when both `config.xfreq.expr` and `config.xfreq.unit` are set to non-empty values. `null` if `config.xfreq.expr` can not be evaluated. |
| `errors` | *array of type string* | Shown only if at least one error is present. May contain `out_of_range`, `read` |

Currently, depending on the type of Input component different events that can trigger webhooks are available:

* for Input instances of type **switch**:
  + `input.toggle_on` - produced when the input instance is toggled from `off` to `on` state
  + `input.toggle_off` - produced when the input instance is toggled from `on` to `off` state
* for Input instances of type **button**:
  + `input.button_push` - produced when the button is pushed once
  + `input.button_longpush` - produced when the button is pushed once for a longer time
  + `input.button_doublepush` - produced when the button is pushed two consecutive times
  + `input.button_triplepush` - produced when the button is pushed three consecutive times
* for Input instances of type **analog**:
  + `input.analog_change` - produced when the analog value percent delta between two measurements is greater than `report_thr`
  + `input.analog_measurement` - produced on a monotonic measurement period (60s)

`input.analog_change` and `input.analog_measurement` support two *attributes*, that can be used to compose conditional [webhooks](/gen2/ComponentsAndServices/Webhook):

| Property | Type | Description |
| --- | --- | --- |
| `percent` | *number* | New analog value in percent |
| `xpercent` | *number or null* | `percent` transformed with `config.xprecent.expr` |

* for Input instances of type **count**:
  + `input.count_change` - produced when delta vs last status change is greater than `count_rep_thr`
  + `input.count_measurement` - produced on a monotonic measurement period (60s)
  + `input.freq_change` - produced when the frequency delta between two measurements is greater than `freq_rep_thr`
  + `input.freq_measurement` - produced on a monotonic measurement period (60s)

`input.count_change` and `input.count_measurement` support two *attributes*, that can be used to compose conditional [webhooks](/gen2/ComponentsAndServices/Webhook):

| Property | Type | Description |
| --- | --- | --- |
| `total` | *number* | Total pulses counted. |
| `xtotal` | *number or null* | `total` transformed with `config.xcounts.expr` |

`input.freq_change` and `input.freq_measurement` support two *attributes*, that can be used to compose conditional [webhooks](/gen2/ComponentsAndServices/Webhook):

| Property | Type | Description |
| --- | --- | --- |
| `freq` | *number* | Measured frequency in Hz. |
| `xfreq` | *number or null* | `freq` transformed with `config.xfreq.expr` |

This section describes notifications for events specific to the Input component. For general information please see
[this page](/gen2/General/Notifications).

Instances of the Input component can send notifications for the following events:

* `btn_down`
* `btn_up`
* `single_push`
* `double_push`
* `triple_push`
* `long_push`

In certain cases, the Input component generates an excessive amount of event or status change notifications which may cause degraded performance or even outages in certain scenarios. To mitigate this, a rate-limiting algorithm (sliding time window) is applied to the generated notifications. If the limit is reached event notifications will be dropped, while status changes will accumulate until the rate limit is no longer enforced. At the end of the time period, an event notification is sent with the counts of missed events and status change notifications, as well as a status change notification if changes were accumulated during the time the rate limiter was active. The limit applied is 80 notifications for a period of 60 seconds.

Inputs add the ability to read the state of an input on the device. \*

| Address | Type | Description |
| --- | --- | --- |
| 100 | 1 bit | State of the device input |

\* Currently available only on Gen4 devices.

note

To calculate the address of a modbus input use the formula: `input_address = inputs_offset + device_input_id * inputs_size`,
where:

inputs\_offset: fixed to 100 for modbus inputs.

device\_input\_id: id of the `Input` component of the device.

inputs\_size: fixed to 10 for inputs.

Example:

To find the modbus address of device `Input 1`:

`input_address = inputs_offset + device_input_id * inputs_size = 100 + 1 * 10 = 110`

The device `Input 1` is at modbus address `110`

* Input.GetConfig HTTP GET Request
* Input.GetConfig Curl Request
* Input.GetConfig Mos Request

```
http://192.168.33.1/rpc/Input.GetConfig?id=0
```

```
curl -X POST -d '{"id":1,"method":"Input.GetConfig","params":{"id":0}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Input.GetConfig '{"id":0}'
```

#### Response

* Input.GetConfig HTTP GET Response
* Input.GetConfig Curl Response
* Input.GetConfig Mos Response

```
{  
  "id": 0,  
  "name": "name",  
  "type": "switch",  
  "enable": true,  
  "invert": false  
}
```

```
{  
  "id": 1,  
  "src": "shellypro1-84cca87c1f90",  
  "params": {  
    "id": 0,  
    "name": "name",  
    "type": "switch",  
    "enable": true,  
    "invert": false  
  }  
}
```

```
{  
  "id": 0,  
  "name": "name",  
  "type": "switch",  
  "enable": true,  
  "invert": false  
}
```

* Input.SetConfig HTTP GET Request
* Input.SetConfig Curl Request
* Input.SetConfig Mos Request

```
http://192.168.33.1/rpc/Input.SetConfig?id=0&config={"name":"Input0"}
```

```
curl -X POST -d '{"id":1,"method":"Input.SetConfig","params":{"id":0,"config":{"name":"Input0"}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Input.SetConfig '{"id":0,"config":{"name":"Input0"}}'
```

#### Response

* Input.SetConfig HTTP GET Response
* Input.SetConfig Curl Response
* Input.SetConfig Mos Response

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

* Input.GetStatus HTTP GET Request
* Input.GetStatus Curl Request
* Input.GetStatus Mos Request

```
http://192.168.33.1/rpc/Input.GetStatus?id=0
```

```
curl -X POST -d '{"id":1,"method":"Input.GetStatus","params":{"id":0}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Input.GetStatus '{"id":0}'
```

#### Response

* Input.GetStatus HTTP GET Response
* Input.GetStatus Curl Response
* Input.GetStatus Mos Response

```
{  
  "id": 0,  
  "state": false  
}
```

```
{  
  "id": 1,  
  "src": "shellypro1-84cca87c1f90",  
  "params": {  
    "id": 0,  
    "state": false  
  }  
}
```

```
{  
  "id": 0,  
  "state": false  
}
```

* Input.CheckExpression HTTP GET Request
* Input.CheckExpression Curl Request
* Input.CheckExpression Mos Request

```
http://192.168.33.1/rpc/Input.CheckExpression?expr="(x/3)+4"&inputs=[1,2,3]
```

```
curl -X POST -d '{"id":1,"method":"Input.CheckExpression","params":{"expr":"(x/3)+4","inputs":[1,2,3]}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Input.CheckExpression '{"expr":"(x/3)+4","inputs":[1,2,3]}'
```

#### Response

* Input.CheckExpression HTTP GET Response
* Input.CheckExpression Curl Response
* Input.CheckExpression Mos Response

```
{  
  "results": [  
    [  
      1,  
      4.333333  
    ],  
    [  
      2,  
      4.666667  
    ],  
    [  
      3,  
      5  
    ]  
  ]  
}
```

```
{  
  "id": 1,  
  "src": "shellypro1-84cca87c1f90",  
  "params": {  
    "results": [  
      [  
        1,  
        4.333333  
      ],  
      [  
        2,  
        4.666667  
      ],  
      [  
        3,  
        5  
      ]  
    ]  
  }  
}
```

```
{  
  "results": [  
    [  
      1,  
      4.333333  
    ],  
    [  
      2,  
      4.666667  
    ],  
    [  
      3,  
      5  
    ]  
  ]  
}
```

* Input.ResetCounters HTTP GET Request
* Input.ResetCounters Curl Request
* Input.ResetCounters Mos Request

```
http://192.168.33.1/rpc/Input.ResetCounters?id=0&type=["counts"]
```

```
curl -X POST -d '{"id":1,"method":"Input.ResetCounters","params":{"id":0,"type":["counts"]}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Input.ResetCounters '{"id":0,"type":["counts"]}'
```

#### Response

* Input.ResetCounters HTTP GET Response
* Input.ResetCounters Curl Response
* Input.ResetCounters Mos Response

```
{  
  "counts": {  
    "total": 177  
  }  
}
```

```
{  
  "id": 1,  
  "src": "shellyplusuni-441793ce3f08",  
  "params": {  
    "counts": {  
      "total": 177  
    }  
  }  
}
```

```
{  
  "counts": {  
    "total": 177  
  }  
}
```

* Input.Trigger HTTP GET Request
* Input.Trigger Curl Request
* Input.Trigger Mos Request

```
http://192.168.33.1/rpc/Input.Trigger?id=0&event_type="single_push"
```

```
curl -X POST -d '{"id":1,"method":"Input.Trigger","params":{"id":0,"event_type":"single_push"}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Input.Trigger '{"id":0,"event_type":"single_push"}'
```

#### Response

* Input.Trigger HTTP GET Response
* Input.Trigger Curl Response
* Input.Trigger Mos Response

```
null
```

```
{  
  "id": 1,  
  "src": "shellyi4g3-543204516120",  
  "params": null  
}
```

```
null
```

* Button press (only when Input `type` = `button`):

> *Example 1:*
>
> Notify that a button press event has occurred.
>
> ```
> {  
>    "src": "shellypro4pm-f008d1d8b8b8",  
>    "dst": "user_1",  
>    "method": "NotifyEvent",  
>    "params": {  
>       "ts": 1631266595.43,  
>       "events": [  
>          {  
>             "component": "input:0",  
>             "id": 0,  
>             "event": "btn_down",  
>             "ts": 1631266595.43  
>          }  
>       ]  
>    }  
> }
> ```

* Button release (only when Input `type` = `button`):

> *Example 2:*
>
> Notify that a button release event has occurred.
>
> ```
> {  
>    "src": "shellypro4pm-f008d1d8b8b8",  
>    "dst": "user_1",  
>    "method": "NotifyEvent",  
>    "params": {  
>       "ts": 1631266564.64,  
>       "events": [  
>          {  
>             "component": "input:0",  
>             "id": 0,  
>             "event": "btn_up",  
>             "ts": 1631266564.64  
>          }  
>       ]  
>    }  
> }
> ```

* Single button push (only when Input `type` = `button`):

> *Example 3:*
>
> Notify that a button single push event has occurred.
>
> ```
> {  
>    "src": "shellypro4pm-f008d1d8b8b8",  
>    "dst": "user_1",  
>    "method": "NotifyEvent",  
>    "params": {  
>       "ts": 1631266595.44,  
>       "events": [  
>          {  
>             "component": "input:0",  
>             "id": 0,  
>             "event": "single_push",  
>             "ts": 1631266595.44  
>          }  
>       ]  
>    }  
> }
> ```

* Double button push (only when Input `type` = `button`):

> *Example 4:*
>
> Notify that a button double push event has occurred.
>
> ```
> {  
>    "src": "shellypro4pm-f008d1d8b8b8",  
>    "dst": "user_1",  
>    "method": "NotifyEvent",  
>    "params": {  
>       "ts": 1631266647.44,  
>       "events": [  
>          {  
>             "component": "input:0",  
>             "id": 0,  
>             "event": "double_push",  
>             "ts": 1631266647.44  
>          }  
>       ]  
>    }  
> }
> ```

* Triple button push (only when Input `type` = `button`):

> *Example 5:*
>
> Notify that a button triple push event has occurred.
>
> ```
> {  
>    "src": "shellypro4pm-f008d1d8b8b8",  
>    "dst": "user_1",  
>    "method": "NotifyEvent",  
>    "params": {  
>       "ts": 1631266647.44,  
>       "events": [  
>          {  
>             "component": "input:0",  
>             "id": 0,  
>             "event": "triple_push",  
>             "ts": 1631266647.44  
>          }  
>       ]  
>    }  
> }
> ```

* Long button push (only when Input `type` = `button`):

> *Example 6:*
>
> Notify that a button long push event has occurred.
>
> ```
> {  
>    "src": "shellypro4pm-f008d1d8b8b8",  
>    "dst": "user_1",  
>    "method": "NotifyEvent",  
>    "params": {  
>       "ts": 1631266629.79,  
>       "events": [  
>          {  
>             "component": "input:0",  
>             "id": 0,  
>             "event": "long_push",  
>             "ts": 1631266629.79  
>          }  
>       ]  
>    }  
> }
> ```

* [Methods](#methods)
  + [Input.SetConfig](#inputsetconfig)
  + [Input.GetConfig](#inputgetconfig)
  + [Input.GetStatus](#inputgetstatus)
  + [Input.CheckExpression](#inputcheckexpression)
  + [Input.ResetCounters](#inputresetcounters)
  + [Input.Trigger](#inputtrigger)
* [Configuration](#configuration)
* [Status](#status)
* [Webhook Events](#webhook-events)
* [Notifications](#notifications)
* [Rate Limit for Notifications](#rate-limit-for-notifications)
* [Modbus registers](#modbus-registers)
  + [Discrete Inputs (Inputs)](#discrete-inputs-inputs)
* [Examples](#examples)
  + [Input.GetConfig example](#inputgetconfig-example)
  + [Input.SetConfig example](#inputsetconfig-example)
  + [Input.GetStatus example](#inputgetstatus-example)
  + [Input.CheckExpression example](#inputcheckexpression-example)
  + [Input.ResetCounters example](#inputresetcounters-example)
  + [Input.Trigger example](#inputtrigger-example)
  + [Notifications example](#notifications-example)
