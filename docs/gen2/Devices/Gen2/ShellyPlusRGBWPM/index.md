Version: 1.0

On this page

# Shelly Plus RGBW PM

Shelly Plus RGBW PM is a device that supports three distinct profiles: `light`, `rgb` and `rgbw`.

In `light` profile there are 4 independent outputs which control brightness of attached LED loads. 4 inputs are logically connected to outputs and can turn the output on/off or change its brightness.

In `rgb` profile there are 3 outputs which control red, green and blue color of LED load. There is one input which can turn on/off and change brightness of all 3 outputs.

In `rgbw` profile there are 4 outputs which control red, green, blue and white of LED load. There is one input which can turn on/off and change brightness of all 4 outputs.

The following components are available in Shelly RGBW PM:

* [System](/gen2/ComponentsAndServices/Sys)
* [WiFi](/gen2/ComponentsAndServices/WiFi)
* [Bluetooth Low Energy](/gen2/ComponentsAndServices/BLE)
* [Cloud](/gen2/ComponentsAndServices/Cloud)
* [MQTT](/gen2/ComponentsAndServices/Mqtt)
* [Outbound Websocket](/gen2/ComponentsAndServices/Ws)
* 4 instances of [Input](/gen2/ComponentsAndServices/Input) (`input:0`, `input:1`, `input:2`, `input:3`)
* 4 instances of [Light](/gen2/ComponentsAndServices/Light) (`light:0`,`light:1`,`light:2`,`light:3`) in `light` profile
* [RGB](/gen2/ComponentsAndServices/RGB) (`rgb:0`) in `rgb` profile
* [RGBW](/gen2/ComponentsAndServices/RGBW) (`rgbw:0`) in `rgbw` profile
* Up to 10 instances of [Script](/gen2/ComponentsAndServices/Script)
* [PlusRGBWPM](#plusrgbwpm)

The PlusRGBWPM component handles the settings of a PlusRGBWPM device.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `config` | *object* | Configuration that the method takes |

*Find more about the config properties in [config section](#configuration)*

*Find the PlusRGBWPM.GetConfig response properties in [config section](#configuration)*

*Find more about the status response properties in [status section](#status)*

The configuration of the PlusRGBWPM component allows you to set high frequency mode of PWM outputs.

| Property | Type | Description |
| --- | --- | --- |
| `hf_mode` | *boolean* | Enable or disable high frequency mode of PWM outputs |

The PlusRGBWPM component does not own any status properties.

* PlusRGBWPM.GetStatus HTTP GET Request
* PlusRGBWPM.GetStatus Curl Request
* PlusRGBWPM.GetStatus Mos Request

```
http://192.168.33.1/rpc/PlusRGBWPM.GetStatus
```

```
curl -X POST -d '{"id":1,"method":"PlusRGBWPM.GetStatus"}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call PlusRGBWPM.GetStatus
```

#### Response

* PlusRGBWPM.GetStatus HTTP GET Response
* PlusRGBWPM.GetStatus Curl Response
* PlusRGBWPM.GetStatus Mos Response

```
{}
```

```
{  
  "id": 1,  
  "params": {}  
}
```

```
{}
```

* PlusRGBWPM.GetConfig HTTP GET Request
* PlusRGBWPM.GetConfig Curl Request
* PlusRGBWPM.GetConfig Mos Request

```
http://192.168.33.1/rpc/PlusRGBWPM.GetConfig
```

```
curl -X POST -d '{"id":1,"method":"PlusRGBWPM.GetConfig"}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call PlusRGBWPM.GetConfig
```

#### Response

* PlusRGBWPM.GetConfig HTTP GET Response
* PlusRGBWPM.GetConfig Curl Response
* PlusRGBWPM.GetConfig Mos Response

```
{  
  "hf_mode": false  
}
```

```
{  
  "id": 1,  
  "params": {  
    "hf_mode": false  
  }  
}
```

```
{  
  "hf_mode": false  
}
```

* PlusRGBWPM.SetConfig HTTP GET Request
* PlusRGBWPM.SetConfig Curl Request
* PlusRGBWPM.SetConfig Mos Request

```
http://192.168.33.1/rpc/PlusRGBWPM.SetConfig?config={"hf_mode":false}
```

```
curl -X POST -d '{"id":1,"method":"PlusRGBWPM.SetConfig","params":{"config":{"hf_mode":false}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call PlusRGBWPM.SetConfig '{"config":{"hf_mode":false}}'
```

#### Response

* PlusRGBWPM.SetConfig HTTP GET Response
* PlusRGBWPM.SetConfig Curl Response
* PlusRGBWPM.SetConfig Mos Response

```
{  
  "restart_required": false  
}
```

```
{  
  "id": 1,  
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

* [PlusRGBWPM](#plusrgbwpm)
* [Methods](#methods)
  + [PlusRGBWPM.SetConfig](#plusrgbwpmsetconfig)
  + [PlusRGBWPM.GetConfig](#plusrgbwpmgetconfig)
  + [PlusRGBWPM.GetStatus](#plusrgbwpmgetstatus)
  + [Configuration](#configuration)
  + [Status](#status)
* [Examples](#examples)
  + [PlusRGBWPM.GetStatus example](#plusrgbwpmgetstatus-example)
  + [PlusRGBWPM.GetConfig example](#plusrgbwpmgetconfig-example)
  + [PlusRGBWPM.SetConfig example](#plusrgbwpmsetconfig-example)
