Version: 1.0

# Shelly 2 PM

Shelly 2 PM Gen 4 is a two-channel device that supports two distinct profiles: `switch` and `cover`. In `switch` profile, each channel may be controlled individually and supports the use of automatic timers, webhooks, and schedules. In `cover` profile, both channels are regarded as a unified device, synchronized by firmware, to provide control of motorized garage doors, window blinds, roof skylights, etc.

The following components are available in Shelly 2 PM Gen4:

* [System](/gen2/ComponentsAndServices/Sys)
* [WiFi](/gen2/ComponentsAndServices/WiFi)
* [Bluetooth Low Energy](/gen2/ComponentsAndServices/BLE)
* [Cloud](/gen2/ComponentsAndServices/Cloud)
* [Modbus](/gen2/ComponentsAndServices/Modbus)
* [MQTT](/gen2/ComponentsAndServices/Mqtt)
* [Outbound Websocket](/gen2/ComponentsAndServices/Ws)
* [Cover](/gen2/ComponentsAndServices/Cover) (`cover:0`) in `cover` profile
* 2 instances of [Input](/gen2/ComponentsAndServices/Input) (`input:0`, `input:1`)
* 2 instances of [Switch](/gen2/ComponentsAndServices/Switch) (`switch:0`, `switch:1`) in `switch` profile
* [Virtual components](/gen2/DynamicComponents/Virtual/)
* [BTHome components](/gen2/DynamicComponents/BTHome/) (not available in Zigbee mode)
* [KNX Integration](/gen2/Integrations/KNX/)
* Up to 10 instances of [Script](/gen2/ComponentsAndServices/Script)
* [Matter](/gen2/ComponentsAndServices/Matter)
* [Zigbee](/gen2/ComponentsAndServices/Zigbee)

Details on the supported Zigbee features and clusters can be found [here](/gen2/Integrations/Zigbee/DeviceFeatures).
