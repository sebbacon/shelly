Version: 1.0

On this page

# HTTP

The HTTP service provides functionality for sending HTTP/HTTPS requests through the RPC methods `HTTP.GET` and `HTTP.POST`. Also a generic `HTTP.Request` RPC call is provided which allows sending several HTTP methods.

*Since version 1.0*

URL strings with `username` and `passwrod` elements are supported as defined in [WHATWG](https://url.spec.whatwg.org/#url-representation). The HTTP client will use the authentication credentials for resources protected by the basic and digest authentication schemes.

Methods in the HTTP service will return an error response with code `-103` for invalid or missing arguments or `-108` if an unacceptable number of request headers was given. If the call is accepted, but the HTTP request fails, the error response will contain one of the following codes:

* `-104` "Deadline exceeded" when the request times out
* `-108` "Resource exhausted" if the response body payload was too large to handle
* `-114` "Unavailable" for other error conditions.

The error message will be prefixed with an additional, internal error code indicating the specific error condition:

* `-10`: Name not resolved
* `-11`: Sending data to remote peer failed
* `-12`: Header parse error
* `-13`: Unsupported encoding
* `-14`: Response too big
* `-15`: Body parse error
* `-16`: Connection closed prematurely
* `-17`: Too many redirects
* `-18`: HTTP Error Response

This method allows fetching resources using HTTP/HTTPS GET requests.

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `url` | *string* | Url address of the request. **Required** |
| `timeout` | *number* | Timeout in seconds. **Optional** |
| `ssl_ca` | *string or null* | Type of the TCP socket. **Optional**   | Value | Description | | --- | --- | | `null` | Default value, the built-in `ca.pem` TLS CA is used for HTTPS requests | | `user_ca.pem` | The user-provided TLS CA is used for HTTPS requests, see [Shelly.PutUserCA](/gen2/ComponentsAndServices/Shelly#shellyputuserca) | | `*` | Disabled certificate validation | |

Attributes in the result:

| Property | Type | Description |
| --- | --- | --- |
| `code` | *number* | Code of the HTTP response |
| `message` | *string* | Msssage of the HTTP response |
| `headers` | *object* | List of HTTP headers sent by the server |
| `body` | *string* | HTTP response body, if `Content-Type` is `text` or `application/json` |
| `body_b64` | *string* | base64 encoded HTTP response body, if body is binary data. Maximum accepted length is 16KB (16384 bytes) |

This method allows posting data and receiving response using HTTP/HTTPS POST requests.

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `url` | *string* | URL address of the request. **Required** |
| `body` | *string* | The request body. **Required** |
| `body_b64` | *string* | base64 encoded binary request body. Either `body` or `body_b64` is allowed |
| `content_type` | *string* | Value of the Content-Type header sent with the request **Optional**, default is application/json |
| `timeout` | *number* | Timeout in seconds. **Optional** |
| `ssl_ca` | *string or null* | Type of the TCP socket. **Optional**   | Value | Description | | --- | --- | | `null` | Default value, the built-in `ca.pem` TLS CA is used for HTTPS requests | | `user_ca.pem` | The user-provided TLS CA is used for HTTPS requests, see [Shelly.PutUserCA](/gen2/ComponentsAndServices/Shelly#shellyputuserca) | | `*` | Disabled certificate validation | |

Attributes in the result:

| Property | Type | Description |
| --- | --- | --- |
| `code` | *number* | Code of the HTTP response |
| `message` | *string* | Message of the HTTP response |
| `headers` | *object* | List of HTTP headers sent by the server |
| `body` | *string* | HTTP response body, if `Content-Type` is `text` or `application/json` |
| `body_b64` | *string* | base64 encoded HTTP response body, if body is binary data. Maximum accepted length is 16KB (16384 bytes) |

This method allows sending several HTTP methods through HTTP/HTTPS and receiving response. Currently supported are GET, POST, PUT, HEAD and DELETE.

`HTTP.Request` also exposes a few additional aspects of the HTTP request being made:

* Can specify timeout for the operation -- seconds of inactivity which will abort the operation;
* Can specify request headers. A maximum of 15 headers, with value sizes limited to 1024 bytes each will be accepted.
* The total request length, including the URL with any GET arguments, headers and body, is limited to 8192 bytes.
* Use `PUT`, `HEAD` and `DELETE` HTTP methods.

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `method` | *string* | Method to send. Valid values are `GET`, `POST`, `PUT`, `HEAD`, `DELETE`. **Required** |
| `url` | *string* | URL address of the request. **Required** |
| `body` | *string* | The request body. **Disallowed** for `GET` and `HEAD` and **Required** for `POST` and `PUT`. |
| `body_b64` | *string* | base64 encoded binary request body. Either `body` or `body_b64` is allowed. |
| `headers` | *object* | User supplied headers for the request, keys are header names and values are header values. **Optional**. `User-Agent` and `Content-Length` headers are disallowed and will be replaced with default values if specified. `Contnet-Type` header defaults to `application/json` for `body` and `application/octet-stream` for `body_b64` if not specified. |
| `timeout` | *number* | Timeout in seconds. **Optional**. Defaults to 15 seconds of inactivity. |
| `ssl_ca` | *string or null* | Type of the TCP socket. **Optional**   | Value | Description | | --- | --- | | `null` | Default value, the built-in `ca.pem` TLS CA is used for HTTPS requests | | `user_ca.pem` | The user-provided TLS CA is used for HTTPS requests, see [Shelly.PutUserCA](/gen2/General/CommonServices/Shelly#shellyputuserca) | | `*` | Disabled certificate validation | |

Attributes in the result:

| Property | Type | Description |
| --- | --- | --- |
| `code` | *number* | Code of the HTTP response |
| `message` | *string* | Message of the HTTP response |
| `headers` | *object* | List of HTTP headers sent by the server |
| `body` | *string* | HTTP response body, if `Content-Type` is `text` or `application/json` |
| `body_b64` | *string* | base64 encoded HTTP response body, if body is binary data. Maximum accepted length is 16KB (16384 bytes) |

* HTTP.GET HTTP GET Request
* HTTP.GET Curl Request
* HTTP.GET Mos Request

```
http://192.168.33.1/rpc/HTTP.GET?url="http://10.33.53.21/rpc/Shelly.GetDeviceInfo"
```

```
curl -X POST -d '{"id":1,"method":"HTTP.GET","params":{"url":"http://10.33.53.21/rpc/Shelly.GetDeviceInfo"}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call HTTP.GET '{"url":"http://10.33.53.21/rpc/Shelly.GetDeviceInfo"}'
```

#### Response

* HTTP.GET HTTP GET Response
* HTTP.GET Curl Response
* HTTP.GET Mos Response

```
{  
  "code": 200,  
  "message": "OK",  
  "headers": {  
    "Server": "ShellyHTTP/1.0.0",  
    "Content-Type": "application/json",  
    "Content-Length": "232",  
    "Connection": "close"  
  },  
  "body": "{\"id\":\"shellydev1-f008d1e2cb4c\", \"mac\":\"F008D1E2CB4C\", \"model\":\"SNSW-devX16EU\", \"gen\":2, \"fw_id\":\"20210908-124312/0.7.0-29-g0df1661-145-rpc-http-get-improvements-2\", \"ver\":\"0.7.0\", \"app\":\"Dev1\", \"auth_en\":false,\"auth_domain\":null}\r\n"  
}
```

```
{  
  "id": 1,  
  "src": "shellydev1-f008d1e2cb4c",  
  "params": {  
    "code": 200,  
    "message": "OK",  
    "headers": {  
      "Server": "ShellyHTTP/1.0.0",  
      "Content-Type": "application/json",  
      "Content-Length": "232",  
      "Connection": "close"  
    },  
    "body": "{\"id\":\"shellydev1-f008d1e2cb4c\", \"mac\":\"F008D1E2CB4C\", \"model\":\"SNSW-devX16EU\", \"gen\":2, \"fw_id\":\"20210908-124312/0.7.0-29-g0df1661-145-rpc-http-get-improvements-2\", \"ver\":\"0.7.0\", \"app\":\"Dev1\", \"auth_en\":false,\"auth_domain\":null}\r\n"  
  }  
}
```

```
{  
  "code": 200,  
  "message": "OK",  
  "headers": {  
    "Server": "ShellyHTTP/1.0.0",  
    "Content-Type": "application/json",  
    "Content-Length": "232",  
    "Connection": "close"  
  },  
  "body": "{\"id\":\"shellydev1-f008d1e2cb4c\", \"mac\":\"F008D1E2CB4C\", \"model\":\"SNSW-devX16EU\", \"gen\":2, \"fw_id\":\"20210908-124312/0.7.0-29-g0df1661-145-rpc-http-get-improvements-2\", \"ver\":\"0.7.0\", \"app\":\"Dev1\", \"auth_en\":false,\"auth_domain\":null}\r\n"  
}
```

* HTTP.POST HTTP GET Request
* HTTP.POST Curl Request
* HTTP.POST Mos Request

```
http://192.168.33.1/rpc/HTTP.POST?url="http://10.33.53.21/rpc/Sys.SetConfig"&body="{\"config\":{\"location\":{\"tz\":\"UTC\"}}}"
```

```
curl -X POST -d '{"id":1,"method":"HTTP.POST","params":{"url":"http://10.33.53.21/rpc/Sys.SetConfig","body":"{\"config\":{\"location\":{\"tz\":\"UTC\"}}}"}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call HTTP.POST '{"url":"http://10.33.53.21/rpc/Sys.SetConfig","body":"{\"config\":{\"location\":{\"tz\":\"UTC\"}}}"}'
```

#### Response

* HTTP.POST HTTP GET Response
* HTTP.POST Curl Response
* HTTP.POST Mos Response

```
{  
  "code": 200,  
  "message": "OK",  
  "headers": {  
    "Server": "ShellyHTTP/1.0.0",  
    "Content-Type": "application/json",  
    "Content-Length": "28",  
    "Connection": "close"  
  },  
  "body": "{\"restart_required\":false}\r\n"  
}
```

```
{  
  "id": 1,  
  "src": "shellydev1-f008d1e2cb4c",  
  "params": {  
    "code": 200,  
    "message": "OK",  
    "headers": {  
      "Server": "ShellyHTTP/1.0.0",  
      "Content-Type": "application/json",  
      "Content-Length": "28",  
      "Connection": "close"  
    },  
    "body": "{\"restart_required\":false}\r\n"  
  }  
}
```

```
{  
  "code": 200,  
  "message": "OK",  
  "headers": {  
    "Server": "ShellyHTTP/1.0.0",  
    "Content-Type": "application/json",  
    "Content-Length": "28",  
    "Connection": "close"  
  },  
  "body": "{\"restart_required\":false}\r\n"  
}
```

* HTTP.Request HTTP GET Request
* HTTP.Request Curl Request
* HTTP.Request Mos Request

```
http://192.168.33.1/rpc/HTTP.Request?method="POST"&url="http://10.33.53.21/rpc/Sys.SetConfig"&body="{\"config\":{\"location\":{\"tz\":\"UTC\"}}}"
```

```
curl -X POST -d '{"id":1,"method":"HTTP.Request","params":{"method":"POST","url":"http://10.33.53.21/rpc/Sys.SetConfig","body":"{\"config\":{\"location\":{\"tz\":\"UTC\"}}}"}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call HTTP.Request '{"method":"POST","url":"http://10.33.53.21/rpc/Sys.SetConfig","body":"{\"config\":{\"location\":{\"tz\":\"UTC\"}}}"}'
```

#### Response

* HTTP.Request HTTP GET Response
* HTTP.Request Curl Response
* HTTP.Request Mos Response

```
{  
  "code": 200,  
  "message": "OK",  
  "headers": {  
    "Server": "ShellyHTTP/1.0.0",  
    "Content-Type": "application/json",  
    "Content-Length": "28",  
    "Connection": "close"  
  },  
  "body": "{\"restart_required\":false}\r\n"  
}
```

```
{  
  "id": 1,  
  "src": "shellydev1-f008d1e2cb4c",  
  "params": {  
    "code": 200,  
    "message": "OK",  
    "headers": {  
      "Server": "ShellyHTTP/1.0.0",  
      "Content-Type": "application/json",  
      "Content-Length": "28",  
      "Connection": "close"  
    },  
    "body": "{\"restart_required\":false}\r\n"  
  }  
}
```

```
{  
  "code": 200,  
  "message": "OK",  
  "headers": {  
    "Server": "ShellyHTTP/1.0.0",  
    "Content-Type": "application/json",  
    "Content-Length": "28",  
    "Connection": "close"  
  },  
  "body": "{\"restart_required\":false}\r\n"  
}
```

* HTTP.GET HTTP GET Request
* HTTP.GET Curl Request
* HTTP.GET Mos Request

```
http://192.168.33.1/rpc/HTTP.GET?url="http://admin:supersecretpassword@10.33.53.21/rpc/Shelly.Reboot"
```

```
curl -X POST -d '{"id":1,"method":"HTTP.GET","params":{"url":"http://admin:supersecretpassword@10.33.53.21/rpc/Shelly.Reboot"}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call HTTP.GET '{"url":"http://admin:supersecretpassword@10.33.53.21/rpc/Shelly.Reboot"}'
```

#### Response

* HTTP.GET HTTP GET Response
* HTTP.GET Curl Response
* HTTP.GET Mos Response

```
{  
  "code": 200,  
  "message": "OK",  
  "headers": {  
    "Connection": "close",  
    "Content-Length": "4",  
    "Content-Type": "application/json",  
    "Server": "ShellyHTTP/1.0.0"  
  },  
  "body": "null"  
}
```

```
{  
  "id": 1,  
  "src": "shellydev1-f008d1e2cb4c",  
  "params": {  
    "code": 200,  
    "message": "OK",  
    "headers": {  
      "Connection": "close",  
      "Content-Length": "4",  
      "Content-Type": "application/json",  
      "Server": "ShellyHTTP/1.0.0"  
    },  
    "body": "null"  
  }  
}
```

```
{  
  "code": 200,  
  "message": "OK",  
  "headers": {  
    "Connection": "close",  
    "Content-Length": "4",  
    "Content-Type": "application/json",  
    "Server": "ShellyHTTP/1.0.0"  
  },  
  "body": "null"  
}
```

* [Authentication support](#authentication-support)
* [Errors](#errors)
* [HTTP.GET](#httpget)
* [HTTP.POST](#httppost)
* [HTTP.Request](#httprequest)
* [Examples](#examples)
  + [HTTP.GET example](#httpget-example)
  + [HTTP.POST example](#httppost-example)
  + [HTTP.Request example](#httprequest-example)
  + [HTTP.GET With authentication credentials example](#httpget-with-authentication-credentials-example)
