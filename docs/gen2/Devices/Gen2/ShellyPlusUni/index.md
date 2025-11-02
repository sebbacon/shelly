Version: 1.0

# Shelly Plus Uni

Shelly Plus Uni is a two-channel device with embedded add-on which provides a wide range of functionalities. In addition the device has one counter input. The channels support the use of automatic timers, webhooks and schedules.

The following components are available in Shelly Plus Uni by default:

* [System](/gen2/ComponentsAndServices/Sys)
* [WiFi](/gen2/ComponentsAndServices/WiFi)
* [Bluetooth Low Energy](/gen2/ComponentsAndServices/BLE)
* [Cloud](/gen2/ComponentsAndServices/Cloud)
* [MQTT](/gen2/ComponentsAndServices/Mqtt)
* [Outbound Websocket](/gen2/ComponentsAndServices/Ws)
* 3 instances of [Input](/gen2/ComponentsAndServices/Input) (`input:0`, `input:1` - digital; `input:2` - counter)
* 2 instances of [Switch](/gen2/ComponentsAndServices/Switch) (`switch:0`, `switch:1`)
* Up to 10 instances of [Script](/gen2/ComponentsAndServices/Script)

In addition, onboard and external peripherals can be linked to optional `Component` instances via:

* `Uni.AddPeripheral` - to add peripheral; aliased by and shares the semantics of [`SensorAddon.AddPeripheral`](/gen2/Addons/ShellySensorAddon#sensoraddonaddperipheral)
* `Uni.RemovePeripheral` - to remove peripheral; aliased by and shares the semantics of [`SensorAddon.RemovePeripheral`](/gen2/Addons/ShellySensorAddon#sensoraddonremoveperipheral)
* `Uni.UpdatePeripheral` - to update peripheral settings; aliased by and shares the semantics of [`SensorAddon.UpdatePeripheral`](/gen2/Addons/ShellySensorAddon#sensoraddonupdateperipheral)
* `Uni.GetPeripherals` - to list all peripherals; aliased by and shares the semantics of [`SensorAddon.GetPeripherals`](/gen2/Addons/ShellySensorAddon#sensoraddongetperipherals)
* `Uni.OneWireScan` - to scan one wire bus; aliased by and shares the semantics of [`SensorAddon.OneWireScan`](/gen2/Addons/ShellySensorAddon#sensoraddononewirescan)

Below is a list of supported peripherals and the `Component` types they can be linked to:

| Peripheral type | Component type |
| --- | --- |
| ds18b20 | [temperature](/gen2/ComponentsAndServices/Temperature) |
| dht22 | [temperature](/gen2/ComponentsAndServices/Temperature), [humidity](/gen2/ComponentsAndServices/Humidity) |
| analog\_in | [input](/gen2/ComponentsAndServices/Input) |
| voltmeter | [voltmeter](/gen2/ComponentsAndServices/Voltmeter) |

Changes in peripheral<->component links made with `Uni|SensorAddon.AddPeripheral`, `Uni|SensorAddon.RemovePeripheral`, `Uni|SensorAddon.UpdatePeripheral` bond the firmware to spawn/destroy Component instances and therefore require reboot to apply.
