This is documentation for Shelly Technical Documentation **0.14**, which is no longer actively maintained.

For up-to-date documentation, see the **[latest version](/gen2/ComponentsAndServices/Introduction)** (1.0).

Version: 0.14

On this page

# Introduction

In the `Components and Services` section, you can find information for all possibly available (may differ, depending on the device/device profile) Components
and Services.

Each Component/Service page in here is structured as follows:

All **Components** always contain the following methods:

* Component.SetConfig
* Component.GetConfig
* Component.GetStatus

**Services** may not have `GetConfig`/`SetConfig` or `GetStatus`.

Additionally, component-specific methods are listed on each page.

More information on how to work with those methods can be found in:

* [General - RPC Protocol](/gen2/0.14/General/RPCProtocol) - Protocol used in Shelly Gen2 devices
* [General - RPC Channels](/gen2/0.14/General/RPCChannels) - Different channels which can be used for working with the API
* [General - Component Concept](/gen2/0.14/General/ComponentConcept) - Core explanation of the concept of a Component

Each **Component**, would have a configuration, available through `GetConfig` and `SetConfig`.

Configuration for **Services** is optional.

Each **Component**, would have a status, available through `GetStatus`.

Status for **Services** is optional.

Components may trigger web hook events. If such are available, for the specific component, they would be documented
in the **Webhook Events** section.

Notifications are a concept that handles `events` and `status changes`.

Each component and service, may support those.

The core ones are:

```
{  
   "component": "switch:0",  
   "id": 0,  
   "event": "config_changed",  
   "restart_require": false,  
   "ts":1654698383.84,  
   "cfg_rev":10  
}
```

```
{  
   "id": 0,  
   "output": true,  
   "source": "WS_in"  
}
```

Some components, may introduce their own concepts and require explanation on how they work. For such cases, there would
be separate component specific articles.

Examples are a list of requests (with specific methods and parameters), shown together with responses.

* [Methods](#methods)
* [Configuration](#configuration)
* [Status](#status)
* [Webhook Events](#webhook-events)
* [Notifications](#notifications)
* [Component specific articles, where needed](#component-specific-articles-where-needed)
* [Examples](#examples)
