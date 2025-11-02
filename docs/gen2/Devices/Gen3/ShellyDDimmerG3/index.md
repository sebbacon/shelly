Version: 1.0

# Shelly D Dimmer

Shelly D Dimmer Gen3 is a device that controls DALI control gears. It implements a single-master application controller on DALI bus and broadcasts to all control gears on the bus (IEC 62386-101 4.6.4). It is a receiver of 8-bit backward frames and transmitter of 16-bit forward frames, following the single-master timing requirements. The device can control DT6 control gears. It has an internal DALI power supply that handles up to 5 control gears without additional power supply.

The following components are available in Shelly D Dimmer Gen3:

* [System](/gen2/ComponentsAndServices/Sys)
* [WiFi](/gen2/ComponentsAndServices/WiFi)
* [Bluetooth Low Energy](/gen2/ComponentsAndServices/BLE)
* [Cloud](/gen2/ComponentsAndServices/Cloud)
* [MQTT](/gen2/ComponentsAndServices/Mqtt)
* [Outbound Websocket](/gen2/ComponentsAndServices/Ws)
* [Virtual components](/gen2/DynamicComponents/Virtual/)
* [BTHome components](/gen2/DynamicComponents/BTHome/)
* 2 instances of [Input](/gen2/ComponentsAndServices/Input) (`input:0`,`input:1`)
* 1 instance of [Light](/gen2/ComponentsAndServices/Light) (`light:0`)
* [DALI](/gen2/ComponentsAndServices/DALI)
* [KNX Integration](/gen2/Integrations/KNX/)
* Up to 10 instances of [Script](/gen2/ComponentsAndServices/Script)
