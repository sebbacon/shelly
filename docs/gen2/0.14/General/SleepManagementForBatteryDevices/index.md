This is documentation for Shelly Technical Documentation **0.14**, which is no longer actively maintained.

For up-to-date documentation, see the **[latest version](/gen2/General/SleepManagementForBatteryDevices)** (1.0).

Version: 0.14

# Sleep management for battery-operated devices

This section describes the generic sleep management for gen2 battery-operated devices (for example, [Shelly Plus H&T](/gen2/0.14/Devices/ShellyPlusHT)).

In order to conserve battery charge and ensure accurate sensor measurements, battery-operated devices spent most of their lifetime in a deepsleep state that deactivates WiFi connectivity. Unless in setup-mode, battery-operated devices only wake up and connect to WiFi to transmit new sensor data.

Once awake, battery-operated devices aim to go back to sleep as soon as possible. In order to do so, the device monitors a number of so called `locks`, which track the communication progress on all outbound channels (cloud, MQTT, UDP) and ongoing services (OTA, webhooks). When all `locks` are released, the device goes back to sleep.

In general, the behavior of battery-operated devices is as follows:

1. When the device wakes up and connects to a WiFi network, it will proactively push its full status via [NotifyFullStatus](/gen2/0.14/General/Notifications#notifyfullstatus) on all enabled outbound channels.
2. The device will keep each channel open for incoming requests, and expects to receive an `EndOfQueue` command (`Mqtt.EndOfQueue {}`, `Udp.EndOfQueue {}`) within a reasonable timeout (2s for MQTT and UDP), meaning there are no more requests. Requests received after an `EndOfQueue` command are not guaranteed to receive a response.
3. When all channels have received an `EndOfQueue` command or have timed out, the device will send a [`sleep` event](/gen2/ComponentsAndServices/Sys#notifications) via the `NotifyEvent` method, meaning it will shortly disconnect and go back to sleep.
