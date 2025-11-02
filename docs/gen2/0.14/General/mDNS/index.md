This is documentation for Shelly Technical Documentation **0.14**, which is no longer actively maintained.

For up-to-date documentation, see the **[latest version](/gen2/General/mDNS)** (1.0).

Version: 0.14

# mDNS

Gen2 shellies advertise themselves the Multicast Domain Name System (mDNS), also known as Bonjour. Devices advertise two types of services:

* `_http._tcp` - a web server serving on port 80. This service is also advertised for Gen1 shellies
* `_shelly._tcp` - service instance specific to Gen2 Shelly devices.

In the TXT record for both services devices include `gen=2`. This key can be used to distinguish from Gen1 shellies if discovery is done using the `_http._tcp` service instance.
