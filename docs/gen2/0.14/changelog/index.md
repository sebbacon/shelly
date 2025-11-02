This is documentation for Shelly Technical Documentation **0.14**, which is no longer actively maintained.

For up-to-date documentation, see the **[latest version](/gen2/changelog)** (1.0).

Version: 0.14

On this page

# Changelog

All notable changes to Shelly GEN2 API Docs will be reflected here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

* [PlusPlugUK](/gen2/0.14/Devices/ShellyPlusPlugUK) Update default max power and max current limits

* [PlusSmoke](/gen2/0.14/Devices/ShellyPlusSmoke) OTA update via cloud

* [PlusSmoke](/gen2/0.14/Devices/ShellyPlusSmoke) New hook type [`smoke.alarm_off`](/gen2/0.14/ComponentsAndServices/Smoke#webhook-events)

* [PlusWallDimmer](/gen2/0.14/Devices/ShellyPlusWallDimmer) Restore night mode in case of power loss
* [PlusWallDimmer](/gen2/0.14/Devices/ShellyPlusWallDimmer) Looped trigger of [`light.on` / `light.off` webhooks](/gen2/0.14/ComponentsAndServices/Light#webhook-events)

* Improvement: PlusWallDimmer - Minor improvement on summary cards UI
* Bug fix: PlusWallDimmer, improve auto on/off timers animation

* [PlusHT](/gen2/0.14/Devices/ShellyPlusHT) [`Temperature`](/gen2/0.14/ComponentsAndServices/Temperature) and [`Humidity`](/gen2/0.14/ComponentsAndServices/Humidity) offsets are applied by twofold
* [PlusSmoke](/gen2/0.14/Devices/ShellyPlusSmoke) Disable `active_between` property in [`Webhooks`](/gen2/0.14/ComponentsAndServices/Webhook)

* Relax notifications rate limit for the [`Input`](/gen2/0.14/ComponentsAndServices/Input#rate-limit-for-notifications) component (80 notifications for a period of 60 seconds)
* [PlusPlugUK](/gen2/0.14/Devices/ShellyPlusPlugUK) Update max power and max current limits

* Use `zopfli` to compress the Web UI bundle
* Minor bug fix of behavior for attached/detached inputs

* [`EnergyMeter`](/gen2/0.14/ComponentsAndServices/EM) Ability to calibrate a new CT from an existing one, [`EM.PhaseToPhaseCalib`](/gen2/0.14/ComponentsAndServices/EM#emphasetophasecalib) and [`EM.PhaseToPhaseCalibReset`](/gen2/ComponentsAndServices/EM#emphasetophasecalibreset)
* [`EnergyMeter`](/gen2/0.14/ComponentsAndServices/EM) Add `no_load` error
* Notifications rate limit for the [`Input`](/gen2/0.14/ComponentsAndServices/Input#rate-limit-for-notifications) component
* [`MQTT Control`](/gen2/0.14/ComponentsAndServices/Mqtt#mqtt-control) Additional topics which allow commands to be sent to the device as well as for publishing results
* [`BLE`](/gen2/0.14/ComponentsAndServices/BLE#observer) Bluetooth observer

* [`HTTP.Request`](/gen2/0.14/ComponentsAndServices/HTTP#httprequest) cannot perform POST HTTPS request to specific sites

* [Pro4PM](/gen2/0.14/Devices/ShellyPro4PM) Show channel name on display when set, if it contains latin characters only.

* New feature: Add support for MQTT control
* New feature: Add support for RPC over MQTT
* New feature: Add support for bluetooth gateway
* New feature: Add phase to phase calibration for Pro3EM
* Improvement: Improve the diagram view for Pro3EM

* [PlusHT](/gen2/0.14/Devices/ShellyPlusHT) Implement a full refresh every 24h (at night time) to clear any artefacts on ePaper display
* [PlusHT](/gen2/0.14/Devices/ShellyPlusHT) Improve display update temperature threshold (change to 0.2C)

* Bug fix: [Pro3EM](/gen2/0.14/Devices/ShellyPro3EM) Totals of active power, apparent power, current are `null`

* [`Switch`](/gen2/0.14/ComponentsAndServices/Switch), [`Cover`](/gen2/0.14/ComponentsAndServices/Cover) Undervoltage protection
* [`Switch`](/gen2/0.14/ComponentsAndServices/Switch) Automatic recovery from overvoltage/undervoltage errors
* [`Input`](/gen2/0.14/ComponentsAndServices/Input) Triple push notification and webhook
* [`EMData`](/gen2/0.14/ComponentsAndServices/EMData) Perpetual total energy counters
* [`EnergyMeter`](/gen2/0.14/ComponentsAndServices/EM) `total_current`, `total_act_power`, `total_aprt_power` attributes in status

* [`Switch`](/gen2/0.14/ComponentsAndServices/Switch) Improve power measurement for `Plus1PM`, `PlugUS`, `PlusPlugS`, `PlusPlugIT`, `PlusPlugUK` (fixes erroneous overvoltage errors; fixes parasitic energy reports when no load is connected)
* [`Switch`](/gen2/0.14/ComponentsAndServices/Switch) Optimize power measurement notifications
* [`Switch`](/gen2/0.14/ComponentsAndServices/Switch), [`Cover`](/gen2/0.14/ComponentsAndServices/Cover) Reduce aggressiveness of overpower/overcurrent protection
* [`Switch`](/gen2/0.14/ComponentsAndServices/Switch), [`Cover`](/gen2/0.14/ComponentsAndServices/Cover) Parasitic status change notifications on overvoltage, overpower and overcurrent errors
* [`Switch`](/gen2/0.14/ComponentsAndServices/Switch), [`Light`](/gen2/0.14/ComponentsAndServices/Light), [`WiFi`](/gen2/0.14/ComponentsAndServices/WiFi) Inaccurate `*.SetConfig` error messages
* [`Webhook`](/gen2/0.14/ComponentsAndServices/Webhook) `active_between` is interpreted incorrectly when period spawns across the next day
* [`Script`](/gen2/0.14/ComponentsAndServices/Script) Crashes when specific scripts are enabled to start on boot
* [`EMData`](/gen2/0.14/ComponentsAndServices/EMData) CSV data download HTTP params processing
* [`EMData`](/gen2/0.14/ComponentsAndServices/EMData) Missing MODBUS data for energy on phases B and C
* [PlusPlugS](/gen2/0.14/Devices/ShellyPlusPlugS), [PlusPlugUK](/gen2/0.14/Devices/ShellyPlusPlugUK) Support dynamic LED transition ranges based on power limit settings
* [PlusPlugS](/gen2/0.14/Devices/ShellyPlusPlugS), [PlusPlugUK](/gen2/0.14/Devices/ShellyPlusPlugUK), [PlusPlugIT](/gen2/0.14/Devices/ShellyPlusPlugIT) Update max power limit to match device prints
* [PlusPlugS](/gen2/0.14/Devices/ShellyPlusPlugS), [PlusPlugUK](/gen2/0.14/Devices/ShellyPlusPlugUK) Improve reaction time of LEDs in power mode
* [PlusPlugS](/gen2/0.14/Devices/ShellyPlusPlugS), [PlusPlugUK](/gen2/0.14/Devices/ShellyPlusPlugUK) Wrong brightness of network status indication
* [PlusPlugS](/gen2/0.14/Devices/ShellyPlusPlugS), [PlusPlugUK](/gen2/0.14/Devices/ShellyPlusPlugUK) Restore night mode in case of power loss
* [PlusPlugS](/gen2/0.14/Devices/ShellyPlusPlugS) Ambiguous voltage shown when output is off
* [PlugUS](/gen2/0.14/Devices/ShellyPlugUS), [PlusPlugIT](/gen2/0.14/Devices/ShellyPlusPlugIT) Wrong LED indication after factory reset
* [Plus2PM](/gen2/0.14/Devices/ShellyPlus2PM), [Pro2PM](/gen2/0.14/Devices/ShellyPro2PM) Guarantee outputs don't turn on after factory reset from `cover` to `switch` profile
* [Pro4PM](/gen2/0.14/Devices/ShellyPro4PM) Display shows wrong time when not synced with NTP
* [PlusSmoke](/gen2/0.14/Devices/ShellyPlusSmoke) Battery charge is not displayed
* [PlusSmoke](/gen2/0.14/Devices/ShellyPlusSmoke) Missing `id` in status change notifications
* [PlusSmoke](/gen2/0.14/Devices/ShellyPlusSmoke) Does not factory reset with 5 button clicks from config mode

* New device support: Added support for Plus Plug S
* New device support: Added support for Plus Plug IT
* New device support: Added support for Plus Plug UK
* New device support: Added support for Pro 3EM
* New feature: Added build version for local web UI
* New feature: Detect firmware update and show message asking for a refresh of the page
* New feature: Add `Undervoltage protection` setting for devices with power metering
* New feature: Add settings for auto recovery for Over/under voltage
* New feature: Add RPC over UDP
* New feature: Add Actions: Webhook-Event for triplepush
* New feature: Add tripplepush input visualisation
* New feature: Add Pro3EM error handling visualisation
* New feature: Add support for Pro3EM actions
* Improvement: Create placeholder with prompt when no scripts
* Improvement: Saving script causes errors in some weird situations
* Improvement: IP and network mask are the only required settings for static IP
* Improvement: Add cover profile default route to home -> /cover/0/overview
* Improvement: Set `Action on power on` default value to `off` when is required
* Bug fix: Ensure `Units` settings is only visible on devices which have units
* Bug fix: Plus Addon - Non-blocking TypeError when adding peripheral
* Bug fix: `RangeError: Invalid time value` error when a device had issues with syncing time
* Bug fix: Can't configure Outbound Web Socket with `TLS no verification` and a `wss://` link on version 0.12.0
* Bug fix: Fix the disappearing factory reset by input checkbox
* Bug fix: Fix showing incorrect component when changing index in URL
* Bug fix: Submenu's active bar is not correctly displayed
* Bug fix: Home is side navigation is not highlighted
* Bug fix: Empty actions placeholder contains wrong icon
* Bug fix: Fix incorrect Pro3EM sum of totals
* Bug fix: Fix timer freezing
* Minor: Home page URL handling for Plus/Pro2PM (Cover/Switch)
* Minor: Actions - Slider text improvement

* [Sensor Add-On](/gen2/0.14/Addons/ShellySensorAddon) support for `Plus1`, `Plus1PM`, `Plus2PM`, `PlusI4`, `PlusI4DC`
* [`Voltmeter`](/gen2/0.14/ComponentsAndServices/Voltmeter) component
* [`Input`](/gen2/0.14/ComponentsAndServices/Input) component: support digital and analog inputs
* Webhook: new types [`input.analog_change`](/gen2/0.14/ComponentsAndServices/Input), [`input.analog_measurement`](/gen2/0.14/ComponentsAndServices/Input), [`voltmeter.measurement`](/gen2/0.14/ComponentsAndServices/Voltmeter), [`temperature.measurement`](/gen2/0.14/ComponentsAndServices/Temperature), [`humidity.measurement`](/gen2/0.14/ComponentsAndServices/Humidity)
* [Scripts](/gen2/0.14/Scripts/ShellyScriptLanguageFeatures): Base64 encoding and decoding
* [Scripts](/gen2/0.14/Scripts/ShellyScriptLanguageFeatures): Access bluetooth functionality - device discovery
* Embedded web: new device UI. Add "Actions" - control local device functionality on component events

* [Cover](/gen2/0.14/ComponentsAndServices/Cover): `Cover.SetConfig` error messages when arguments are out of range
* [Cover](/gen2/0.14/ComponentsAndServices/Cover): calibration fails when `obstruction_detection.holdoff` exceeds open/close duration
* ECO Mode fails to apply after WiFi reconnect
* [Webhook](/gen2/0.14/ComponentsAndServices/Webhook): fix invocation of `http://localhost` / `http://127.0.0.1` urls
* [Scripts](/gen2/0.14/Scripts/ShellyScriptLanguageFeatures): fix memory leak in `Shelly.emitEvent`
* [`Light`](/gen2/0.14/ComponentsAndServices/Light) component: fix validation of [`night_mode.active_between`](/gen2/0.14/ComponentsAndServices/Light#configuration) parameter

* [PlusHT](/gen2/0.14/Devices/ShellyPlusHT): Change [`wakeup_period`](/gen2/0.14/ComponentsAndServices/Sys#status) to 2h

* Sys: Add event to announce scheduled soft restart
* Webhook: Add expanded context for evaluation of conditions and token replacement and configurable repeatability
* Temperature and Humidity: offset
* Cover: configurable idle hold-off period

* BLE: Updated configuration to include separate `enable` flag for the RPC service
* Sys: `restart_required` property is no longer set to `true` when a restart is scheduled automatically
* RPC handlers are disabled when a soft reboot is scheduled. Error code will be -109
* Webhook: Expand the context for evaluation of conditions and token replacement with device status, configuration and info
* Cover: last position is stored in non-volatile memory when movement ends

* Duplicate notification for some types of events
* Cover: losing position when multiple GoToPosition commands are enqueued
* Increased CPU frequency limit in ECO Mode
* PlusHT: fixes in display behavior
* Cover: improve stability with ECO Mode

* Device instability caused by ZX synchronizer during flash operations
* Memory leak in scripts

* `Pro1PM`, `Pro2PM`, `Pro4PM`, `Plus2PM`: Synchronize output operations with voltage zero-cross

* Off-by-1 error in some timezones

* Mis-provisioned `Plus1`, `Plus1PM` devices

* When editing a script, there is a “**Snippets**” section, which allows you to use snippets to write code faster
* On the Scripts (listing) page, there is a new **Library** button, that allows you to install scripts, directly from our GitHub page
* In the scripts library, you can change the library url for the specific device and **load your own library**

* Major restructuring of the documentation, so that most of the APIs are now easy to find in the new combined “**Components and Services**” section
* Request, responses are now reformatted to look better/are easier to use/understand
* Formatting of parameters, error codes and others are now rendered in tables to improve readability
* Each Component/Service page is now following similar page structure
* New components and their respective documentation had been added (see next)

* [client\_id](/gen2/ComponentsAndServices/Mqtt#configuration) parameter in MQTT configuration
* [discoverable](/gen2/ComponentsAndServices/Sys#configuration) property to System configuration
* [Range extender](/gen2/ComponentsAndServices/WiFi#configuration)
* [Outbound Websocket](/gen2/ComponentsAndServices/Ws) component
* [Webhooks](/gen2/ComponentsAndServices/Webhook) and [schedules](/gen2/ComponentsAndServices/Schedule) revisions
* [Webhooks](/gen2/ComponentsAndServices/Webhook): conditions; variable interpolation in URLs
* Status change notification for [cfg\_rev](/gen2/ComponentsAndServices/Sys#status) attribute
* [KVS](/gen2/ComponentsAndServices/KVS) service
* [Temperature](/gen2/ComponentsAndServices/Temperature) component
* [Humidity](/gen2/ComponentsAndServices/Humidity) component
* [DevicePower](/gen2/ComponentsAndServices/DevicePower) component
* [Light](/gen2/ComponentsAndServices/Light) component
* [Sleep](/gen2/General/SleepManagementForBatteryDevices) management for battery-operated devices
* Scripts: register [handlers](/gen2/Scripts/ShellyScriptLanguageFeatures#http-handlers) to incoming HTTP requests
* Scripts: [broadcast events](/gen2/Scripts/ShellyScriptLanguageFeatures#shellyemitevent)
* Scripts: synchronous access to [configuration](/gen2/Scripts/ShellyScriptLanguageFeatures#shellygetcomponentconfig), [status](/gen2/Scripts/ShellyScriptLanguageFeatures#shellygetcomponentstatus), [device info](/gen2/Scripts/ShellyScriptLanguageFeatures#shellygetdeviceinfo), [current script id](/gen2/Scripts/ShellyScriptLanguageFeatures#shellygetcurrentscriptid)

* MQTT: Change MQTT QOS level to 1
* MQTT: Retain LWT messages
* BLE: Require restart to apply BLE config changes
* Scripts: Error handling behavior changes to a more strict mode. Previously, errors during script execution only terminated the current context -- specific callback invokcation, for example. Now, errors encountered during script execution terminate the script and are reflected in its status.
* For battery-operated devices: deprecate `wakeup_period` property in [System configuration](/gen2/ComponentsAndServices/Sys#configuration) (moved to [System status](/gen2/ComponentsAndServices/Sys#status))

* Scripts: Script causing device crashes are detected and disabled automatically
* Scripts: Crash on MQTT unsubscribe when MQTT is disabled
* Power values oscillation between 0W and 1W on Plus1PM
* Crash when calling Shelly.Update without parameters
* Wrong aenergy values with low-power loads on Pro devices
* Validation of cid and event parameters of [Webhook.Create](/gen2/ComponentsAndServices/Webhook#Webhook.Update), [Webhook.Update](/gen2/ComponentsAndServices/Webhook#Webhook.Update)
* Crash due to race-conditions between TCP errors and queued callbacks
* Poor device responsiveness during HTTPS webhooks execution
* Incorrect ACL when authenticaion is disabled
* Erroneous overpower events on `Plus1PM` and `PlugUS` devices
* MQTT: Ignored [`topic_prefix`](/gen2/ComponentsAndServices/Mqtt#configuration)

* Erroneous overvoltage events on `Plus1PM` devices

* Wrong power consumption values displayed on Pro4PM boot
* Incorrect behavior of reset button (all devices)
* Fix mis-provisioned `Plus1PM` devices

* Schedules around DST time shifts

* New [HTTP.Request](/gen2/ComponentsAndServices/HTTP#httprequest) RPC method with support for `GET`, `POST`, `PUT`, `HEAD` and `DELETE`.
* [Cover](/gen2/ComponentsAndServices/Cover) component
* Only applicable for multi-profile devices: RPC methods [Shelly.ListProfiles](/gen2/ComponentsAndServices/Shelly#shellylistprofiles), [Shelly.SetProfile](/gen2/ComponentsAndServices/Shelly#shellysetprofile); `profile` key in the responses of [Sys.GetConfig](/gen2/ComponentsAndServices/Sys#configuration), [Shelly.GetDeviceInfo](/gen2/0.14/ComponentsAndServices/Shelly#shellygetdeviceinfo) and [/shelly](/gen2/ComponentsAndServices/Shelly#http-endpoint-shelly)
* Support for [`/ota` HTTP endpoint](/gen2/ComponentsAndServices/Shelly#http-endpoint-ota), for backward compatibility with Gen1 devices.
* Embedded web now has UI for changing the display brightness on Pro4PM
* Device name (if set) is now shown everywhere in the UI of embedded web to ensure users, using multiple browser tabs, would know on
  which device they are making their changes
* **Experimental support** for [Economy mode](/gen2/ComponentsAndServices/Sys) in the embedded web, decreasing power consumption of devices when latency is not critical.
  Since, this is still experimental, there is no support for changing it in the application yet.
  Enabling the option may have adverse effects and we do not recommend it for general usage. At this stage, it is intended for testing purposes and power consumption measurements.

* Switch: setting `power_limit` to `null` will apply the default overpower threshold instead of disabling overpower protection.
* MQTT: do not show `pass` in response of `MQTT.GetConfig`
* Change response format of [Shelly.ListProfiles](/gen2/ComponentsAndServices/Shelly#shellylistprofiles)
* Improved Plus I4 UI in embedded web

* Scripts: Fixed Status change notifications being duplicated as Event notifications.
* Webhooks: fixed decoding of URLs containing the `"` character.
* Power factor measurement on Pro4PM.
* Initial/on start up power metering improvements
* `WiFi|Eth.SetConfig` - fixed ipv4mode invalid argument error message
* Ethernet improvements that should fix some issues with devices hanging/crashing
* Embedded web - Wrong channel name was displayed on Plus I4
* Disable SMP (Symmetric Multiprocessing) on all devices

* Broken `aenergy` update in `Switch` component [status](/gen2/ComponentsAndServices/Switch#status)

* **Experimental support** for [Economy mode](/gen2/ComponentsAndServices/Sys#configuration), decreasing power consumption of devices when latency is not critical. We do not include support for this feature in application and local web interface. Enabling the option may have adverse effects and we do not recommend it for general usage. At this stage, it is intended for testing purposes and power consumption measurements.
* Local web interface: Display the input state of the switch
* Local web interface: Explanation of power limit
* Ability to do OTA Update from url

* [`Webhook.Update`](/gen2/ComponentsAndServices/Webhook#webhookupdate) can now modify `cid` (component instance id) of an existing webhook.

* Display negative values for `apower` and `aеnergy` in `Switch` component [status](/gen2/ComponentsAndServices/Switch#status)
* `ssl_ca` and `name` validation in Webhook.Update
* `unixtime` will be `null` in Sys.GetStatus when not synced with NTP server
* Ethernet IP address notification on connect
* Local web interface: Pro4PM issue with authentication menu
* Local web interface: Time in local webpage not correct

* Local web interface: Webhook, Script, Schedule list
* Local web interface: invert switch
* Local web interface: Input/Output-Setting & Invert Switch is missing

* [MQTT](/gen2/Scripts/ShellyScriptLanguageFeatures#mqtt) support in scripts
* [Limitations of the resources](/gen2/Scripts/ShellyScriptLanguageFeatures#limitations) used by a script
* Option to set brightness of the Pro4PM's screen when it is idle through a new [UI component](/gen2/0.14/Devices/ShellyPro4PM#ui)
* Basic [MQTT tutorial](/gen2/ComponentsAndServices/Mqtt#MQTTSetup) in the docs
* [Placeholder notation](/gen2/) in the docs
* Math API for [scripts](/gen2/Scripts/ShellyScriptLanguageFeatures#math-api)
* Initial release of [Shelly Scripts](/gen2/Scripts/ShellyScriptLanguageFeatures)
* User-configurable overvoltage (`voltage_limit`) and overcurrent (`current_limit`) protection in [Switch](/gen2/ComponentsAndServices/Switch#configuration)
* Local web interface: selection of discovered WiFi APs
* Configuration revision number added to [System Component](/gen2/ComponentsAndServices/Sys) configuration
* Set `active_between` parameter in Webhook.Create/Update with HH and MM, which are hours and minutes respectively, and can be specified with or without leading zeros in 24-hour format
* `device.name` parameter in [System Component](/gen2/ComponentsAndServices/Sys) configuration
* `sntp.server` parameter in [System Component](/gen2/ComponentsAndServices/Sys) configuration
* Limit maximum number of simultaneous non-persistent RPC channels

* Event and status handlers in scripts
* Plus1 crash when `Switch.SetConfig()` is invoked
* MQTT topic prefix configuration shows the correct default value
* Local web interface: schedules time set, Pro4PM channel handling

* Overpower protection (`power_limit`) in [Switch](/gen2/ComponentsAndServices/Switch#configuration)
  can be disabled
* The response type of [`Webhook`](/gen2/ComponentsAndServices/Webhook): `Update`, `Delete`, `DeleteAll`; and [`Schedule`](/gen2/ComponentsAndServices/Schedule): `Update` and `Delete` methods is now empty (`null`), in unison with other APIs.

* Firmware version and device temperature in the screen UI of Pro4PM
* RPC communication [over UDP](/gen2/General/RPCChannels#udp)

* [`/shelly` HTTP endpoint](/gen2/ComponentsAndServices/Shelly#http-endpoint-shelly) does not require authentication anymore
* Bug causing Pro4PM's screen to crash when scrolling too fast in one direction

* Ability to [change the prefix](/gen2/ComponentsAndServices/Mqtt#configuration) of MQTT topics
* Ability to publish each component's status on a dedicated [MQTT topic](/gen2/ComponentsAndServices/Mqtt#configuration) `status/<component:[id]>`
* [Debug log streams](/gen2/General/DebugLogs) over UDP, MQTT and websocket
* New property `nameserver` in the [configuration](/gen2/ComponentsAndServices/Eth#configuration) of the Ethernet component
* Missing [timezones](/gen2/ComponentsAndServices/Shelly#shellylisttimezones)
* New method [HTTP.POST](/gen2/ComponentsAndServices/HTTP#httppost)
* HTTP `headers` and `body` in the response of [HTTP.GET](/gen2/ComponentsAndServices/HTTP#httpget)
* Changelog page :)

* [Authentication over UART and MQTT](/gen2/ComponentsAndServices/Shelly#shellysetauth)

* Sporadic temperature jumps in the readings of temperature sensors
* Voltage reported as 0 when [Switch](/gen2/ComponentsAndServices/Switch#status) output is off

* Streamline payloads of [event notifications](/gen2/General/Notifications#notifyevent): improve event descriptions, add reference to event origin

* First public version released

* [0.14.4 2023-05-10](#0144-2023-05-10)
  + [Fixed](#fixed)
* [0.14.3 2023-04-20](#0143-2023-04-20)
  + [Fixed](#fixed-1)
  + [Added](#added)
* [0.14.2 2023-03-28](#0142-2023-03-28)
  + [Fixed](#fixed-2)
  + [Local Embedded Web](#local-embedded-web)
* [0.14.1 2023-03-08](#0141-2023-03-08)
  + [Fixed](#fixed-3)
  + [Changed](#changed)
  + [Local Embedded Web](#local-embedded-web-1)
* [0.14.0 2023-02-28](#0140-2023-02-28)
  + [Added](#added-1)
  + [Fixed](#fixed-4)
  + [Changed](#changed-1)
  + [Local Embedded Web](#local-embedded-web-2)
* [0.13.2 2023-02-21](#0132-2023-02-21)
  + [Fixed](#fixed-5)
* [0.13.1 2023-02-09](#0131-2023-02-09)
  + [Local Embedded Web](#local-embedded-web-3)
* [0.13.0 2023-02-09](#0130-2023-02-09)
  + [Added](#added-2)
  + [Fixed](#fixed-6)
  + [Local Embedded Web](#local-embedded-web-4)
* [0.12.0 2022-12-06](#0120-2022-12-06)
  + [Added](#added-3)
  + [Fixed](#fixed-7)
  + [Changed](#changed-2)
* [0.11.4 2022-10-24](#0114-2022-10-24)
  + [Added](#added-4)
  + [Changed](#changed-3)
  + [Fixed](#fixed-8)
* [0.11.3 2022-10-14](#0113-2022-10-14)
  + [Fixed](#fixed-9)
* [0.11.2 2022-10-04](#0112-2022-10-04)
  + [Changed](#changed-4)
  + [Fixed](#fixed-10)
* [0.11.1 2022-09-09](#0111-2022-09-09)
  + [Fixed](#fixed-11)
* [0.11.0 2022-08-30](#0110-2022-08-30)
  + [Embedded/local web improvements:](#embeddedlocal-web-improvements)
  + [API Documentation improvements:](#api-documentation-improvements)
  + [Added](#added-5)
  + [Changed](#changed-5)
  + [Fixed](#fixed-12)
* [0.10.3 2022-06-17](#0103-2022-06-17)
  + [Fixed](#fixed-13)
* [0.10.2 2022-05-31](#0102-2022-05-31)
  + [Fixed](#fixed-14)
* [0.10.1 2022-03-30](#0101-2022-03-30)
  + [Fixed](#fixed-15)
* [0.10.0 2022-03-08](#0100-2022-03-08)
  + [Added](#added-6)
  + [Changed](#changed-6)
  + [Fixed](#fixed-16)
* [0.9.3 2022-01-17](#093-2022-01-17)
  + [Fixed](#fixed-17)
* [0.9.2 2022-01-14](#092-2022-01-14)
  + [Added](#added-7)
  + [Changed](#changed-7)
  + [Fixed](#fixed-18)
* [0.9.1 2021-12-03](#091-2021-12-03)
  + [Fixed](#fixed-19)
* [0.9.0 2021-12-01](#090-2021-12-01)
  + [Added](#added-8)
  + [Fixed](#fixed-20)
  + [Changed](#changed-8)
* [0.8.1 - 2021-09-21](#081---2021-09-21)
  + [Added](#added-9)
  + [Fixed](#fixed-21)
* [0.8.0 - 2021-09-13](#080---2021-09-13)
  + [Added](#added-10)
  + [Removed](#removed)
  + [Fixed](#fixed-22)
  + [Changed](#changed-9)
* [0.7.0 - 2021-09-01](#070---2021-09-01)
  + [Added](#added-11)
