Version: 1.0

On this page

*Since version 0.9.0*

The Script component handles management of scripts on the device. It uses `Script` as RPC namespace and provides the methods:

* [`Script.GetConfig`](#scriptgetconfig-example)
* [`Script.SetConfig`](#scriptsetconfig-example)
* [`Script.GetStatus`](#scriptgetstatus-example)
* [`Script.List`](#scriptlist)
* [`Script.Create`](#scriptcreate)
* [`Script.Delete`](#scriptdelete)
* [`Script.Start`](#scriptstart)
* [`Script.Stop`](#scriptstop)
* [`Script.PutCode`](#scriptputcode)
* [`Script.GetCode`](#scriptgetcode)
* [`Script.Eval`](#scripteval)

A script on the device is a container or a slot consisting of meta data and a file - the actual executable code.
The Script component offers RPC endpoints for creation, modification, configuration and execution of scripts.

A script in a slot can be running or not and can be configured to run on boot. More information about the scripting language and the opportunities it gives can be found on the [Language Features page](/gen2/Scripts/ShellyScriptLanguageFeatures). You can also check out the [short tutorial](/gen2/Scripts/Tutorial).

note

A number of [limitations](/gen2/Scripts/ShellyScriptLanguageFeatures#resource-limits) apply and [known issues](/gen2/Scripts/ShellyScriptLanguageFeatures#known-issues) exist. Please refer to the [language features](/gen2/Scripts/ShellyScriptLanguageFeatures) page for more details.

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the script |
| `config` | *object* | Configuration that the method takes |

*Find more about the config properties in [config section](#configuration)*

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the script |

*Find the Script.GetConfig response properties in [config section](#configuration)*

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the script |

This method creates a new script.

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `name` | *string* | Name of the script. If it is missed, a default name `script_id` will be assigned (e.g. `script_0`). **Optional** |

Attributes in the result:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the created script |

This method allows uploading code to an existing, but not currently running script. If the script is running, it must be stopped before trying to overwrite, otherwise an error is returned. Furthermore, the maximum size of a script is limited, see the section on [resource limits](/gen2/Scripts/ShellyScriptLanguageFeatures#resource-limits).

note

Uploading of code might need to happen in chunks. If the size of the file to be uploaded is large, and there is a need
to upload files in chunks use the append parameter to add the next part of the content.
We have a Python tool in our [GitHub repo](https://github.com/ALLTERCO/shelly-script-examples/tree/main/tools) that is uploading scripts in chunks of 1024 bytes.

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the created script |
| `code` | *string* | The code which will be included in the script (the length must be greater than 0). **Required** |
| `append` | *boolean* | `true` to append the code, `false` otherwise. If set to false, the existing code will be overwritten. Default value: `false`. **Optional** |

Attributes in the result:

| Property | Type | Description |
| --- | --- | --- |
| `len` | *number* | The total code length in bytes |

This method downloads code from an existing script.

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the created script |
| `offset` | *number* | Byte offset from the beginning. Default value: `0`. **Optional** |
| `len` | *number* | Bytes to read. Default value: maximum possible number of bytes till the end is reached. **Optional** |

Attributes in the result:

| Property | Type | Description |
| --- | --- | --- |
| `data` | *string* | The requested data chunk |
| `left` | *number* | Number of bytes remaining till the end of the code |

This method evaluates or executes some code inside of a specified script.

The specified script must be running.

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the script |
| `code` | *string* | Argument to evaluate (the length must be greater than 0). **Required** |

Script with id=1

```
let a = 5+5
```

Attributes in the result:

| Property | Type | Description |
| --- | --- | --- |
| `result` | *string* | The result of the evaluation |

This method runs a script.

Up to 3 scripts can be running at any given time.

If there is no code put in the script the method will return an error.

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the created script |

Attributes in the result:

| Property | Type | Description |
| --- | --- | --- |
| `was_running` | *boolean* | `true` if the script was running in the previous state, `false` otherwise |

This method stops the execution of a script.

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the created script |

Attributes in the result:

| Property | Type | Description |
| --- | --- | --- |
| `was_running` | *boolean* | `true` if the script was running in the previous state, `false` otherwise |

This method lists all scripts.

This method takes no parameters.

Attributes in the result:

| Property | Type | Description |
| --- | --- | --- |
| `scripts` | *array of objects* | List of all created scripts   | Property | Type | Description | | --- | --- | --- | | `id` | *number* | Id of the script | | `name` | *string* | Name of the script | | `enable` | *boolean* | `true` if the script runs by default on boot, `false` otherwise | | `running` | *boolean* | `true` if currently running, `false` otherwise | |

This method removes specified script.

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the created script |

The result from this method is `null`.

The configuration of the Script component shows the identifiers of the script, as well as whether it is run on boot.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the script |
| `name` | *string* | Name of the script |
| `enable` | *boolean* | `true` if the script runs by default on boot, `false` otherwise |

The status of the Script component shows whether the script is currently running.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the script |
| `running` | *boolean* | `true` if the script is currently running, `false` otherwise |
| `mem_used` | *number* | Bytes of memory currently used by this script |
| `mem_peak` | *number* | Peak memory used by this script since it was started |
| `mem_free` | *number* | Available memory for all scripts (memory pool for JS is shared among script instances) |
| `cpu` | *number* | (since 1.7.0) Portion of time spent in the JS interpreter of this script instance, calculated every 10 seconds |
| `errors` | *array* | **Optional**, present only when the script execution resulted in an error. The array contains description of the type of error. Possible errors are:   | Error | Condition | | --- | --- | | `crashed` | The script caused a device crash | | `syntax_error` | Incorrect javascript syntax | | `reference_error` | Undefined variable | | `type_error` | Accessing unexistent property or property with wrong type | | `out_of_memory` | Out of memory | | `out_of_codespace` | Out of code space | | `internal_error` | Internal interpreter error | | `not_implemented` | Functionality not implemented | | `file_read_error` | File read error | | `bad_arguments` | Arguments fail verification | |

* Script.SetConfig HTTP GET Request
* Script.SetConfig Curl Request
* Script.SetConfig Mos Request

```
http://192.168.33.1/rpc/Script.SetConfig?id=1&config={"enable":true}
```

```
curl -X POST -d '{"id":1,"method":"Script.SetConfig","params":{"id":1,"config":{"enable":true}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Script.SetConfig '{"id":1,"config":{"enable":true}}'
```

#### Response

* Script.SetConfig HTTP GET Response
* Script.SetConfig Curl Response
* Script.SetConfig Mos Response

```
{  
  "restart_required": false  
}
```

```
{  
  "id": 1,  
  "src": "shellypro1-84cca87c1f90",  
  "params": {  
    "restart_required": false  
  }  
}
```

```
{  
  "restart_required": false  
}
```

* Script.GetConfig HTTP GET Request
* Script.GetConfig Curl Request
* Script.GetConfig Mos Request

```
http://192.168.33.1/rpc/Script.GetConfig?id=1
```

```
curl -X POST -d '{"id":1,"method":"Script.GetConfig","params":{"id":1}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Script.GetConfig '{"id":1}'
```

#### Response

* Script.GetConfig HTTP GET Response
* Script.GetConfig Curl Response
* Script.GetConfig Mos Response

```
{  
  "id": 1,  
  "name": "scr_1",  
  "enable": false  
}
```

```
{  
  "id": 1,  
  "src": "shellypro1-84cca87c1f90",  
  "params": {  
    "id": 1,  
    "name": "scr_1",  
    "enable": false  
  }  
}
```

```
{  
  "id": 1,  
  "name": "scr_1",  
  "enable": false  
}
```

* Script.GetStatus HTTP GET Request
* Script.GetStatus Curl Request
* Script.GetStatus Mos Request

```
http://192.168.33.1/rpc/Script.GetStatus?id=1
```

```
curl -X POST -d '{"id":1,"method":"Script.GetStatus","params":{"id":1}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Script.GetStatus '{"id":1}'
```

#### Response

* Script.GetStatus HTTP GET Response
* Script.GetStatus Curl Response
* Script.GetStatus Mos Response

```
{  
  "id": 1,  
  "running": false  
}
```

```
{  
  "id": 1,  
  "src": "shellypro1-84cca87c1f90",  
  "params": {  
    "id": 1,  
    "running": false  
  }  
}
```

```
{  
  "id": 1,  
  "running": false  
}
```

* Script.Create HTTP GET Request
* Script.Create Curl Request
* Script.Create Mos Request

```
http://192.168.33.1/rpc/Script.Create?name="my_script"
```

```
curl -X POST -d '{"id":1,"method":"Script.Create","params":{"name":"my_script"}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Script.Create '{"name":"my_script"}'
```

#### Response

* Script.Create HTTP GET Response
* Script.Create Curl Response
* Script.Create Mos Response

```
{  
  "id": 1  
}
```

```
{  
  "id": 1,  
  "src": "shellypro1-84cca87c1f90",  
  "params": {  
    "id": 1  
  }  
}
```

```
{  
  "id": 1  
}
```

* Script.PutCode HTTP GET Request
* Script.PutCode Curl Request
* Script.PutCode Mos Request

```
http://192.168.33.1/rpc/Script.PutCode?id=1&code="console.log(5+6)"
```

```
curl -X POST -d '{"id":1,"method":"Script.PutCode","params":{"id":1,"code":"console.log(5+6)"}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Script.PutCode '{"id":1,"code":"console.log(5+6)"}'
```

#### Response

* Script.PutCode HTTP GET Response
* Script.PutCode Curl Response
* Script.PutCode Mos Response

```
{  
  "len": 16  
}
```

```
{  
  "id": 1,  
  "src": "shellypro1-84cca87c1f90",  
  "params": {  
    "len": 16  
  }  
}
```

```
{  
  "len": 16  
}
```

* Script.GetCode HTTP GET Request
* Script.GetCode Curl Request
* Script.GetCode Mos Request

```
http://192.168.33.1/rpc/Script.GetCode?id=1
```

```
curl -X POST -d '{"id":1,"method":"Script.GetCode","params":{"id":1}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Script.GetCode '{"id":1}'
```

#### Response

* Script.GetCode HTTP GET Response
* Script.GetCode Curl Response
* Script.GetCode Mos Response

```
{  
  "data": "console.log(5+6)",  
  "left": 0  
}
```

```
{  
  "id": 1,  
  "src": "shellypro1-84cca87c1f90",  
  "params": {  
    "data": "console.log(5+6)",  
    "left": 0  
  }  
}
```

```
{  
  "data": "console.log(5+6)",  
  "left": 0  
}
```

* Script.Eval HTTP GET Request
* Script.Eval Curl Request
* Script.Eval Mos Request

```
http://192.168.33.1/rpc/Script.Eval
```

```
curl -X POST -d '{"id":1,"method":"Script.Eval"}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Script.Eval
```

#### Response

* Script.Eval HTTP GET Response
* Script.Eval Curl Response
* Script.Eval Mos Response

```
{  
  "result": "15"  
}
```

```
{  
  "id": 1,  
  "src": "shellypro1-84cca87c1f90",  
  "params": {  
    "result": "15"  
  }  
}
```

```
{  
  "result": "15"  
}
```

* Script.Start HTTP GET Request
* Script.Start Curl Request
* Script.Start Mos Request

```
http://192.168.33.1/rpc/Script.Start?id=1
```

```
curl -X POST -d '{"id":1,"method":"Script.Start","params":{"id":1}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Script.Start '{"id":1}'
```

#### Response

* Script.Start HTTP GET Response
* Script.Start Curl Response
* Script.Start Mos Response

```
{  
  "was_running": false  
}
```

```
{  
  "id": 1,  
  "src": "shellypro1-84cca87c1f90",  
  "params": {  
    "was_running": false  
  }  
}
```

```
{  
  "was_running": false  
}
```

* Script.Stop HTTP GET Request
* Script.Stop Curl Request
* Script.Stop Mos Request

```
http://192.168.33.1/rpc/Script.Stop?id=1
```

```
curl -X POST -d '{"id":1,"method":"Script.Stop","params":{"id":1}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Script.Stop '{"id":1}'
```

#### Response

* Script.Stop HTTP GET Response
* Script.Stop Curl Response
* Script.Stop Mos Response

```
{  
  "was_running": true  
}
```

```
{  
  "id": 1,  
  "src": "shellypro1-84cca87c1f90",  
  "params": {  
    "was_running": true  
  }  
}
```

```
{  
  "was_running": true  
}
```

* Script.List HTTP GET Request
* Script.List Curl Request
* Script.List Mos Request

```
http://192.168.33.1/rpc/Script.List
```

```
curl -X POST -d '{"id":1,"method":"Script.List"}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Script.List
```

#### Response

* Script.List HTTP GET Response
* Script.List Curl Response
* Script.List Mos Response

```
{  
  "scripts": [  
    {  
      "id": 1,  
      "name": "my_script",  
      "enable": false,  
      "running": true  
    },  
    {  
      "id": 2,  
      "name": "my_script2",  
      "enable": false,  
      "running": false  
    }  
  ]  
}
```

```
{  
  "id": 1,  
  "src": "shellypro1-84cca87c1f90",  
  "params": {  
    "scripts": [  
      {  
        "id": 1,  
        "name": "my_script",  
        "enable": false,  
        "running": true  
      },  
      {  
        "id": 2,  
        "name": "my_script2",  
        "enable": false,  
        "running": false  
      }  
    ]  
  }  
}
```

```
{  
  "scripts": [  
    {  
      "id": 1,  
      "name": "my_script",  
      "enable": false,  
      "running": true  
    },  
    {  
      "id": 2,  
      "name": "my_script2",  
      "enable": false,  
      "running": false  
    }  
  ]  
}
```

* Script.Delete HTTP GET Request
* Script.Delete Curl Request
* Script.Delete Mos Request

```
http://192.168.33.1/rpc/Script.Delete?id=1
```

```
curl -X POST -d '{"id":1,"method":"Script.Delete","params":{"id":1}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Script.Delete '{"id":1}'
```

#### Response

* Script.Delete HTTP GET Response
* Script.Delete Curl Response
* Script.Delete Mos Response

```
null
```

```
{  
  "id": 1,  
  "src": "shellypro1-84cca87c1f90",  
  "params": null  
}
```

```
null
```

* [Methods](#methods)
  + [Script.SetConfig](#scriptsetconfig)
  + [Script.GetConfig](#scriptgetconfig)
  + [Script.GetStatus](#scriptgetstatus)
  + [Script.Create](#scriptcreate)
  + [Script.PutCode](#scriptputcode)
  + [Script.GetCode](#scriptgetcode)
  + [Script.Eval](#scripteval)
  + [Script.Start](#scriptstart)
  + [Script.Stop](#scriptstop)
  + [Script.List](#scriptlist)
  + [Script.Delete](#scriptdelete)
* [Configuration](#configuration)
* [Status](#status)
* [Examples](#examples)
  + [Script.SetConfig example](#scriptsetconfig-example)
  + [Script.GetConfig example](#scriptgetconfig-example)
  + [Script.GetStatus example](#scriptgetstatus-example)
  + [Script.Create example](#scriptcreate-example)
  + [Script.PutCode example](#scriptputcode-example)
  + [Script.GetCode example](#scriptgetcode-example)
  + [Script.Eval example](#scripteval-example)
  + [Script.Start example](#scriptstart-example)
  + [Script.Stop example](#scriptstop-example)
  + [Script.List example](#scriptlist-example)
  + [Script.Delete example](#scriptdelete-example)
