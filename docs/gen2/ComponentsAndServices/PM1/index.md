Version: 1.0

On this page

# PM1

The PM1 component handles electrical power metering capabilities. It uses `PM1` as the RPC namespace and provides the methods:

* [`PM1.SetConfig`](#pm1setconfig-example) to update the component's [configuration](#configuration)
* [`PM1.GetConfig`](#pm1getconfig-example) to obtain the component's [configuration](#configuration)
* [`PM1.GetStatus`](#pm1getstatus-example) to obtain the component's [status](#status)
* [`PM1.ResetCounters`](#pm1resetcounters-example) to reset component's energy counters

PM1 components are identified with `PM1:<id>` in objects containing multiple component payloads.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the PM1 component instance |
| `config` | *object* | Configuration that the method takes |

*Find more about the config properties in [config section](#configuration)*

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the PM1 component instance |

*Find the PM1.GetConfig response properties in [config section](#configuration)*

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the PM1 component instance |

*Find more about the status response properties in [status section](#status)*

This method resets associated counters.

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the PM1 component instance. **Required** |
| `type` | *array of strings* | Array of strings, selects which counter to reset **Optional** |

note

If no 'type' is provided, the method will reset all available counters.

Attributes in the result:

| Property | Type | Description |
| --- | --- | --- |
| `aenergy` | *object* | Information about the active energy counter prior to reset   | Property | Type | Description | | --- | --- | --- | | `total` | *number* | Last counter value of the total energy consumed in Watt-hours | |
| `ret_aenergy` | *object* | Information about the returned active energy counter prior to reset   | Property | Type | Description | | --- | --- | --- | | `total` | *number* | Last counter value of the total returned energy consumed in Watt-hours | |

The configuration of the PM1 component contains information about the id and name of the component.

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the PM1 component instance |
| `name` | *string or null* | Name of the PM1 instance |
| `reverse` | *bool* | Reverse measurement direction of active power and energy for the PM1 component. *setting the reverse option requires restart* |

The status of the PM1 component contains information about the measured variables. To obtain the status of the PM1 component its `id` must be specified.

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the PM1 component instance |
| `voltage` | *number* | Last measured voltage in Volts |
| `current` | *number* | Last measured current in Amperes |
| `apower` | *number* | Last measured instantaneous active power (in Watts) delivered to the attached load |
| `aprtpower` | *number* | Last measured instantaneous apparent power (in Volt-Amperes) delivered to the attached load (shown if applicable) |
| `pf` | *number* | Last measured power factor (shown if applicable) |
| `freq` | *number* | Last measured network frequency (shown if applicable) |
| `aenergy` | *object* | Information about the active energy counter   | Property | Type | Description | | --- | --- | --- | | `total` | *number* | Total energy consumed in **Watt-hours** | | `by_minute` | *array of type number* | Energy consumption in **Milliwatt-hours** for the last three complete minutes. The 0-th element indicates the counts accumulated during the minute preceding `minute_ts`. Present only if the device clock is synced. | | `minute_ts` | *number* | Unix timestamp marking the start of the current minute (in UTC). | |
| `ret_aenergy` | *object* | Information about the returned active energy counter \*   | Property | Type | Description | | --- | --- | --- | | `total` | *number* | Total returned energy consumed in Watt-hours | | `by_minute` | *array of type number* | Returned energy consumption by minute (in Milliwatt-hours) for the last three minutes (the lower the index of the element in the array, the closer to the current moment the minute) | | `minute_ts` | *number* | Unix timestamp marking the start of the current minute (in UTC). | |
| `errors` | *array of type string* | Error conditions occurred. May contain `power_meter_failure`, `out_of_range:voltage`, `out_of_range:current`, `out_of_range:aprtpower`, `out_of_range:apower`(shown if at least one error is present) |

note

* `ret_aenergy` - the active energy added to this container is also added to `aenergy` container. All the consumed
  energy is collected in `aenergy` regardless of the direction(consumed or returned) of the active energy.

PM1 component supports conditional webhooks.

Events related to the PM1 component that can trigger webhooks:

* `voltage_change` - when the voltage has changed with at least 1V and 10% from the last reported value.
  + `voltage_change` event supports attributes, that can be used to compose conditional [webhooks](/gen2/ComponentsAndServices/Webhook):

    | Property | Type | Description |
    | --- | --- | --- |
    | `voltage` | *number* | New voltage in Volts |
* `current_change` - when the current has changed with at least 0.02A and 5% from the last reported value.
  + `current_change` event supports attributes, that can be used to compose conditional [webhooks](/gen2/ComponentsAndServices/Webhook):

    | Property | Type | Description |
    | --- | --- | --- |
    | `current` | *number* | New current in Amps |
* `apower_change` - when the active power has changed with at least 1W and 5% from the last reported value.
  + `apower_change` event supports attributes, that can be used to compose conditional [webhooks](/gen2/ComponentsAndServices/Webhook):

    | Property | Type | Description |
    | --- | --- | --- |
    | `apower` | *number* | New active power in Watts |

* PM1.SetConfig HTTP GET Request
* PM1.SetConfig Curl Request
* PM1.SetConfig Mos Request

```
http://192.168.33.1/rpc/PM1.SetConfig?id=0&config={"name":"Meter","reverse":true}
```

```
curl -X POST -d '{"id":1,"method":"PM1.SetConfig","params":{"id":0,"config":{"name":"Meter","reverse":true}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call PM1.SetConfig '{"id":0,"config":{"name":"Meter","reverse":true}}'
```

#### Response

* PM1.SetConfig HTTP GET Response
* PM1.SetConfig Curl Response
* PM1.SetConfig Mos Response

```
{  
  "restart_required": true  
}
```

```
{  
  "id": 1,  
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

* PM1.GetConfig HTTP GET Request
* PM1.GetConfig Curl Request
* PM1.GetConfig Mos Request

```
http://192.168.33.1/rpc/PM1.GetConfig?id=0
```

```
curl -X POST -d '{"id":1,"method":"PM1.GetConfig","params":{"id":0}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call PM1.GetConfig '{"id":0}'
```

#### Response

* PM1.GetConfig HTTP GET Response
* PM1.GetConfig Curl Response
* PM1.GetConfig Mos Response

```
{  
  "id": 0,  
  "name": "PM1device",  
  "reverse": false  
}
```

```
{  
  "id": 1,  
  "params": {  
    "id": 0,  
    "name": "PM1device",  
    "reverse": false  
  }  
}
```

```
{  
  "id": 0,  
  "name": "PM1device",  
  "reverse": false  
}
```

* PM1.GetStatus HTTP GET Request
* PM1.GetStatus Curl Request
* PM1.GetStatus Mos Request

```
http://192.168.33.1/rpc/PM1.GetStatus?id=0
```

```
curl -X POST -d '{"id":1,"method":"PM1.GetStatus","params":{"id":0}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call PM1.GetStatus '{"id":0}'
```

#### Response

* PM1.GetStatus HTTP GET Response
* PM1.GetStatus Curl Response
* PM1.GetStatus Mos Response

```
{  
  "id": 0,  
  "voltage": 225.9,  
  "current": 0,  
  "apower": 0,  
  "freq": 50,  
  "aenergy": {  
    "total": 11.679,  
    "by_minute": [  
      0,  
      0,  
      0  
    ],  
    "minute_ts": 1654511972  
  },  
  "ret_aenergy": {  
    "total": 4.126,  
    "by_minute": [  
      0,  
      0,  
      0  
    ],  
    "minute_ts": 1654511318  
  },  
  "errors": [  
    "power_meter_failure",  
    "out_of_range:voltage",  
    "out_of_range:current",  
    "out_of_range:apower",  
    "out_of_range:aprtpower"  
  ]  
}
```

```
{  
  "id": 1,  
  "src": "shellyplus1pm-441793ce3f08",  
  "params": {  
    "id": 0,  
    "voltage": 225.9,  
    "current": 0,  
    "apower": 0,  
    "freq": 50,  
    "aenergy": {  
      "total": 11.679,  
      "by_minute": [  
        0,  
        0,  
        0  
      ],  
      "minute_ts": 1654511972  
    },  
    "ret_aenergy": {  
      "total": 4.126,  
      "by_minute": [  
        0,  
        0,  
        0  
      ],  
      "minute_ts": 1654511318  
    },  
    "errors": [  
      "power_meter_failure",  
      "out_of_range:voltage",  
      "out_of_range:current",  
      "out_of_range:apower",  
      "out_of_range:aprtpower"  
    ]  
  }  
}
```

```
{  
  "id": 0,  
  "voltage": 225.9,  
  "current": 0,  
  "apower": 0,  
  "freq": 50,  
  "aenergy": {  
    "total": 11.679,  
    "by_minute": [  
      0,  
      0,  
      0  
    ],  
    "minute_ts": 1654511972  
  },  
  "ret_aenergy": {  
    "total": 4.126,  
    "by_minute": [  
      0,  
      0,  
      0  
    ],  
    "minute_ts": 1654511318  
  },  
  "errors": [  
    "power_meter_failure",  
    "out_of_range:voltage",  
    "out_of_range:current",  
    "out_of_range:apower",  
    "out_of_range:aprtpower"  
  ]  
}
```

* PM1.ResetCounters HTTP GET Request
* PM1.ResetCounters Curl Request
* PM1.ResetCounters Mos Request

```
http://192.168.33.1/rpc/PM1.ResetCounters?id=0&type=["aenergy","ret_aenergy"]
```

```
curl -X POST -d '{"id":1,"method":"PM1.ResetCounters","params":{"id":0,"type":["aenergy","ret_aenergy"]}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call PM1.ResetCounters '{"id":0,"type":["aenergy","ret_aenergy"]}'
```

#### Response

* PM1.ResetCounters HTTP GET Response
* PM1.ResetCounters Curl Response
* PM1.ResetCounters Mos Response

```
{  
  "aenergy": {  
    "total": 11.679  
  },  
  "ret_aenergy": {  
    "total": 5.817  
  }  
}
```

```
{  
  "id": 1,  
  "src": "shellypluspmmini-44179bf90f08",  
  "params": {  
    "aenergy": {  
      "total": 11.679  
    },  
    "ret_aenergy": {  
      "total": 5.817  
    }  
  }  
}
```

```
{  
  "aenergy": {  
    "total": 11.679  
  },  
  "ret_aenergy": {  
    "total": 5.817  
  }  
}
```

* [Methods](#methods)
  + [PM1.SetConfig](#pm1setconfig)
  + [PM1.GetConfig](#pm1getconfig)
  + [PM1.GetStatus](#pm1getstatus)
  + [PM1.ResetCounters](#pm1resetcounters)
* [Configuration](#configuration)
* [Status](#status)
* [Webhook Events](#webhook-events)
* [Examples](#examples)
  + [PM1.SetConfig example](#pm1setconfig-example)
  + [PM1.GetConfig example](#pm1getconfig-example)
  + [PM1.GetStatus example](#pm1getstatus-example)
  + [PM1.ResetCounters example](#pm1resetcounters-example)
