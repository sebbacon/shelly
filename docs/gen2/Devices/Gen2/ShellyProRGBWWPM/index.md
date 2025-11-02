Version: 1.0

# Shelly Pro RGBWW PM

Shelly Pro RGBWW PM is a device that supports four distinct profiles: `light`, `rgbcct` and `cctx2`, `rgbx2light`.

In `light` profile there are 5 independent outputs which control brightness of attached LED loads. 5 inputs are logically connected to outputs and can turn the output on/off or change its brightness.

In `rgbcct` profile there are 3 outputs which control red, green and blue color of LED load. They are used in `RGB` component. `CCT` uses 2 outputs for controling cct light. Input 0 and 1 controls RGB component. Input 2 and 3 are used for CCT component.

In `cctx2` profile there are total 4 outputs - for each `CCT` component 2 outputs controls warm/cold light. Input 0 and 1 controls `CCT:0` component. Input 2 and 3 are used for `CCT:1` component.

In `rgbx2light` profile there are 3 outputs which control red, green and blue color of LED load. They are used in `RGB` component. 2 `Light` components uses other 2 outputs. Input 0 controls `RGB` component. Input 2 and Input 3 are logically connected to `Light` components.

The following components are available in Shelly RGBWW PM:

* [System](/gen2/ComponentsAndServices/Sys)
* [WiFi](/gen2/ComponentsAndServices/WiFi)
* [Bluetooth Low Energy](/gen2/ComponentsAndServices/BLE)
* [Cloud](/gen2/ComponentsAndServices/Cloud)
* [MQTT](/gen2/ComponentsAndServices/Mqtt)
* [Outbound Websocket](/gen2/ComponentsAndServices/Ws)
* 5 instances of [Input](/gen2/ComponentsAndServices/Input) (`input:0`, `input:1`, `input:2`, `input:3`, `input:4`)
* 5 instances of [Light](/gen2/ComponentsAndServices/Light) (`light:0`,`light:1`,`light:2`,`light:3`, `light:4`) in `light` profile. (`light:0`,`light:1`) in `rgbx2light` profile
* [RGB](/gen2/ComponentsAndServices/RGB) (`rgb:0`) in `rgbcct` profile and `rgbx2light` profile.
* [CCT](/gen2/ComponentsAndServices/CCT) (`cct:0`) in `rgbcct` profile, (`cct:0`, `cct:1`) in `cctx2` profile
* Up to 10 instances of [Script](/gen2/ComponentsAndServices/Script)
* [Ethernet](/gen2/ComponentsAndServices/Eth)
* [Virtual components](/gen2/DynamicComponents/Virtual/)
* [BTHome components](/gen2/DynamicComponents/BTHome/)
