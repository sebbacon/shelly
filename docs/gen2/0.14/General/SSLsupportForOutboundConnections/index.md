This is documentation for Shelly Technical Documentation **0.14**, which is no longer actively maintained.

For up-to-date documentation, see the **[latest version](/gen2/General/SSLsupportForOutboundConnections)** (1.0).

Version: 0.14

On this page

# SSL support for outbound connections

A CA bundle which covers many of the widely-used SSL providers is already available for Shelly-NG. In cases where the built-in bundle doesn't include a needed certificate, or cases in which self-signed server certificates are used, a second CA bundle can be added by the user. For outgoing TCP connections with TLS support, the CA bundle can be chosen by:

* `"*"` - use SSL but disable certificate validation
* `"ca.pem"` - use the default CA bundle
* `"user_ca.pem"` - use a bundle uploaded by [Shelly.PutUserCA](/gen2/0.14/ComponentsAndServices/Shelly#shellyputuserca)

caution

It is recommended to use no more than 1 HTTPS webhook by event. The reason is that triggering such webhooks slows down the device and makes it delay some responses for about 4 seconds.

* [Custom CA PEM Bundle](#custom-ca-pem-bundle)
