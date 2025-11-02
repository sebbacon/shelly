Version: 1.0

# Shelly Pro 2 PM

Shelly Pro 2 PM is a two-channel device that supports two distinct profiles: `switch` and `cover`. In `switch` profile, each channel may be controlled individually and supports the use of automatic timers, webhooks, and schedules. In `cover` profile, both channels are regarded as a unified device, synchronized by firmware, to provide control of motorized garage doors, window blinds, roof skylights, etc.

The following components are available in Shelly Pro 2 PM:

* [System](/gen2/ComponentsAndServices/Sys)
* [WiFi](/gen2/ComponentsAndServices/WiFi)
* [Ethernet](/gen2/ComponentsAndServices/Eth)
* [Bluetooth Low Energy](/gen2/ComponentsAndServices/BLE)
* [Cloud](/gen2/ComponentsAndServices/Cloud)
* [MQTT](/gen2/ComponentsAndServices/Mqtt)
* [Outbound Websocket](/gen2/ComponentsAndServices/Ws)
* [Cover](/gen2/ComponentsAndServices/Cover) (`cover:0`) in `cover` profile
* 2 instances of [Input](/gen2/ComponentsAndServices/Input) (`input:0`, `input:1`)
* 2 instances of [Switch](/gen2/ComponentsAndServices/Switch) (`switch:0`, `switch:1`) in `switch` profile
* Up to 10 instances of [Script](/gen2/ComponentsAndServices/Script)
* [Virtual components](/gen2/DynamicComponents/Virtual/)
* [BTHome components](/gen2/DynamicComponents/BTHome/)
* [KNX Integration](/gen2/Integrations/KNX/)
