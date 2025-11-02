This is documentation for Shelly Technical Documentation **0.14**, which is no longer actively maintained.

For up-to-date documentation, see the **[latest version](/gen2/ComponentsAndServices/Illuminance)** (1.0).

Version: 0.14

On this page

# Illuminance

The Illuminance component handles the monitoring of device's illuminance sensors. Illuminance components are identified with `illuminance:<id>` in objects containing multiple component payloads.

The Illuminance component uses `Illuminance` as RPC namespace and implements the minimal component interface:

* [`Illuminance.GetConfig`](#illuminancegetconfig-example) to obtain the component's [configuration](#configuration)
* [`Illuminance.SetConfig`](#illuminancesetconfig-example) to update the component's [configuration](#configuration)
* [`Illuminance.GetStatus`](#illuminancegetstatus-example) to obtain the component's [status](#status)

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the Illuminance component instance |
| `config` | *object* | Configuration that the method takes |

*Find more about the config properties in [config section](#configuration)*

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the Illuminance component instance |

*Find the Illuminance.GetConfig response properties in [config section](#configuration)*

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the Illuminance component instance |

*Find more about the status response properties in [status section](#status)*

The configuration of the Illuminance component allows to adjust the `illumination` thresholds (`dark_thr` / `bright_thr`). To Get/Set the configuration of the Illuminance component its `id` must be specified.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the Illuminance component instance |
| `name` | *string* | Name of the Illuminance instance. `name` length should not exceed 64 chars |
| `dark_thr` | *number* | Threshold in lux. Accepted range is device-specific |
| `bright_thr` | *number* | `bright` threshold in lux. Accepted range is device-specific |

The status of the Illuminance component represents the measurement of the associated illuminance sensor. To obtain the status of the Illuminance component its `id` must be specified.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the Illuminance component instance |
| `lux` | *number or null* | Illuminance in lux (`null` if valid value could not be obtained) |
| `illumination` | *string or null* | Illuminance level interpreted according to `dark_thr`/`bright_thr` (`null` if valid value could not be obtained): `lux` below `dark_thr` is interpreted as `dark`, `lux` between `dark_thr` and `bright_thr` is interpreted as `twilight`, `lux` above `bright_thr` is interpreted as `bright` |
| `errors` | *array of type string* | Shown only if at least one error is present. May contain `out_of_range`, `read` when there is problem reading sensor |

There is one event related to the Illuminance component that can trigger webhooks:

* `illuminance.change` - produced when `illumination` (`dark`/`twilight`/`bright`) has changed between two measurements

`illuminance.change` support two *attributes*, that can be used to compose conditional [webhooks](/gen2/0.14/ComponentsAndServices/Webhook):

* `lux`: number, new illuminance in lux
* `illumination`: string, new illuminance level interpreted according to `dark_thr`/`bright_thr`

* Illuminance.SetConfig HTTP GET Request
* Illuminance.SetConfig Curl Request
* Illuminance.SetConfig Mos Request

```
http://192.168.33.1/rpc/Illuminance.SetConfig?id=0&config={"name":"Illuminance0"}
```

```
curl -X POST -d '{"id":1,"method":"Illuminance.SetConfig","params":{"id":0,"config":{"name":"Illuminance0"}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Illuminance.SetConfig '{"id":0,"config":{"name":"Illuminance0"}}'
```

* Illuminance.GetConfig HTTP GET Request
* Illuminance.GetConfig Curl Request
* Illuminance.GetConfig Mos Request

```
http://192.168.33.1/rpc/Illuminance.GetConfig?id=0
```

```
curl -X POST -d '{"id":1,"method":"Illuminance.GetConfig","params":{"id":0}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Illuminance.GetConfig '{"id":0}'
```

#### Response

* Illuminance.GetConfig HTTP GET Response
* Illuminance.GetConfig Curl Response
* Illuminance.GetConfig Mos Response

```
{  
  "id": 0,  
  "name": null,  
  "dark_thr": 200,  
  "bright_thr": 300  
}
```

```
{  
  "id": 1,  
  "src": "shellypro4pm-f008d1d8b8b8",  
  "params": {  
    "id": 0,  
    "name": null,  
    "dark_thr": 200,  
    "bright_thr": 300  
  }  
}
```

```
{  
  "id": 0,  
  "name": null,  
  "dark_thr": 200,  
  "bright_thr": 300  
}
```

* Illuminance.GetStatus HTTP GET Request
* Illuminance.GetStatus Curl Request
* Illuminance.GetStatus Mos Request

```
http://192.168.33.1/rpc/Illuminance.GetStatus?id=0
```

```
curl -X POST -d '{"id":1,"method":"Illuminance.GetStatus","params":{"id":0}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Illuminance.GetStatus '{"id":0}'
```

#### Response

* Illuminance.GetStatus HTTP GET Response
* Illuminance.GetStatus Curl Response
* Illuminance.GetStatus Mos Response

```
{  
  "id": 0,  
  "lux": 350,  
  "illumination": "bright",  
  "errors": [  
    "out_of_range"  
  ]  
}
```

```
{  
  "id": 1,  
  "src": "shellypro4pm-f008d1d8b8b8",  
  "params": {  
    "id": 0,  
    "lux": 350,  
    "illumination": "bright",  
    "errors": [  
      "out_of_range"  
    ]  
  }  
}
```

```
{  
  "id": 0,  
  "lux": 350,  
  "illumination": "bright",  
  "errors": [  
    "out_of_range"  
  ]  
}
```

* [Methods](#methods)
  + [Illuminance.SetConfig](#illuminancesetconfig)
  + [Illuminance.GetConfig](#illuminancegetconfig)
  + [Illuminance.GetStatus](#illuminancegetstatus)
* [Configuration](#configuration)
* [Status](#status)
* [Webhook Events](#webhook-events)
* [Examples](#examples)
  + [Illuminance.SetConfig example](#illuminancesetconfig-example)
  + [Illuminance.GetConfig example](#illuminancegetconfig-example)
  + [Illuminance.GetStatus example](#illuminancegetstatus-example)
