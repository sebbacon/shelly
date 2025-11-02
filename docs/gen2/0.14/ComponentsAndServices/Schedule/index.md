This is documentation for Shelly Technical Documentation **0.14**, which is no longer actively maintained.

For up-to-date documentation, see the **[latest version](/gen2/ComponentsAndServices/Schedule)** (1.0).

Version: 0.14

On this page

# Schedule

This service allows execution of RPC methods at defined instances in time, using Mongoose's cron library. Basic CRUD interface is exposed for manipulating schedule configurations. There is a limit of 20 schedule instances per device. A revison number is maintained which is incremented on every update of the schedules. It is returned in the result of RPC calls and is also included in the [Status](/gen2/0.14/ComponentsAndServices/Sys#status) object of the Sys component.

A **schedule job** is represented in JSON in the following format:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id assigned to the job when it is created. This is used in subsequent Update / Delete calls |
| `enable` | *boolean* | `true` to enable the execution of this job, `false` otherwise. It is `true` by default. |
| `timespec` | *string* | As defined by [cron](https://github.com/mongoose-os-libs/cron). Note that leading 0s are not supported (e.g.: for 8 AM you should set `8` instead of `08`). |
| `calls` | *array of objects* | RPC methods and arguments to be invoked when the job gets executed. It must contain **at least one** valid object. There is a limit of 5 calls per schedule job   | Property | Type | Description | | --- | --- | --- | | `method` | *string* | Name of the RPC method. **Required** | | `params` | *object* | The parameters used to invoke the RPC call. If the call requires no parameters `params` will be omitted | |

> *Example:*
>
> Schedule job which will turn the Switch with id=0 OFF, every day at 17:34:
>
> ```
> {  
>      "id": 1,  
>      "enable": true,  
>      "timespec": "0 34 17 * * SUN,MON,TUE,WED,THU,FRI,SAT",  
>      "calls": [{  
>          "method": "Switch.Set",  
>          "params": {  
>            "id": 0,  
>            "on": false  
>          }  
>        }  
>      ]  
> }
> ```

This method creates a new schedule job.

Parameters (*their meaning is defined by the schedule job format in the [beginning](#schedule-object-structure) of this page*):

| Property | Type | Description |
| --- | --- | --- |
| `enable` | *boolean* | `true` to enable the execution of this job, `false` otherwise. It is `true` by default. |
| `timespec` | *string* | As defined by [cron](https://github.com/mongoose-os-libs/cron). Note that leading 0s are not supported (e.g.: for 8 AM you should set `8` instead of `08`). |
| `calls` | *array of objects* | RPC methods and arguments to be invoked when the job gets executed. It must contain **at least one** valid object. There is a limit of 5 calls per schedule job   | Property | Type | Description | | --- | --- | --- | | `method` | *string* | Name of the RPC method. **Required** | | `params` | *object* | The parameters used to invoke the RPC call. If the call requires no parameters `params` will be omitted | |

Attributes in the result:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the created job |
| `rev` | *number* | Current revision number of the schedule instances |

> *Example:*
>
> Schedule job which will turn the Switch with id=0 ON, every day at 9:03:
>
> ```
> {  
>     "enable":true,   
>     "timespec":"0 3 9 * * SUN,MON,TUE,WED,THU,FRI,SAT",   
>     "calls":[{  
>        "method":"Switch.Set",   
>        "params":{  
>           "id":0,   
>           "on":true   
>          }  
>       }  
>    ]  
>  }
> ```

This method updates an existing schedule job.

Parameters (*their meaning is defined by the schedule job format in the [beginning](#schedule-object-structure) of this page*):

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id assigned to the job when it is created. This is used in subsequent Update / Delete calls |
| `enable` | *boolean* | `true` to enable the execution of this job, `false` otherwise. It is `true` by default. |
| `timespec` | *string* | As defined by [cron](https://github.com/mongoose-os-libs/cron). Note that leading 0s are not supported (e.g.: for 8 AM you should set `8` instead of `08`) |
| `calls` | *array of objects* | RPC methods and arguments to be invoked when the job gets executed. It must contain **at least one** valid object. There is a limit of 5 calls per schedule job |

Attributes in the result:

| Property | Type | Description |
| --- | --- | --- |
| `rev` | *number* | Current revision number of the schedule instances |

This method lists all existing schedules for this device.

This method takes no parameters.

Attributes in the result:

| Property | Type | Description |
| --- | --- | --- |
| `jobs` | *array of objects* | Each entry is a schedule job object (described [above](#schedule-object-structure)) |
| `rev` | *number* | Current revision number of the schedule instances |

This method deletes an existing schedule job.

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the job to be deleted **Required** |

Attributes in the result:

| Property | Type | Description |
| --- | --- | --- |
| `rev` | *number* | Current revision number of the schedule instances |

This method deletes all existing schedule jobs.

This method takes no parameters.

Attributes in the result:

| Property | Type | Description |
| --- | --- | --- |
| `rev` | *number* | Current revision number of the schedule instances |

* Schedule.Create HTTP GET Request
* Schedule.Create Curl Request
* Schedule.Create Mos Request

```
http://192.168.33.1/rpc/Schedule.Create?timespec="0 0 22 * * FRI"&calls=[{"method":"Shelly.GetDeviceInfo"}]
```

```
curl -X POST -d '{"id":1,"method":"Schedule.Create","params":{"timespec":"0 0 22 * * FRI","calls":[{"method":"Shelly.GetDeviceInfo"}]}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Schedule.Create '{"timespec":"0 0 22 * * FRI","calls":[{"method":"Shelly.GetDeviceInfo"}]}'
```

#### Response

* Schedule.Create HTTP GET Response
* Schedule.Create Curl Response
* Schedule.Create Mos Response

```
{  
  "id": 3,  
  "rev": 5  
}
```

```
{  
  "id": 1,  
  "src": "shellypro4pm-f008d1d8b8b8",  
  "params": {  
    "id": 3,  
    "rev": 5  
  }  
}
```

```
{  
  "id": 3,  
  "rev": 5  
}
```

* Schedule.Update HTTP GET Request
* Schedule.Update Curl Request
* Schedule.Update Mos Request

```
http://192.168.33.1/rpc/Schedule.Update?id=3&enable=false
```

```
curl -X POST -d '{"id":1,"method":"Schedule.Update","params":{"id":3,"enable":false}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Schedule.Update '{"id":3,"enable":false}'
```

#### Response

* Schedule.Update HTTP GET Response
* Schedule.Update Curl Response
* Schedule.Update Mos Response

```
{  
  "rev": 11  
}
```

```
{  
  "id": 1,  
  "src": "shellyplus1-a8032abe54dc",  
  "params": {  
    "rev": 11  
  }  
}
```

```
{  
  "rev": 11  
}
```

* Schedule.List HTTP GET Request
* Schedule.List Curl Request
* Schedule.List Mos Request

```
http://192.168.33.1/rpc/Schedule.List
```

```
curl -X POST -d '{"id":1,"method":"Schedule.List"}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Schedule.List
```

#### Response

* Schedule.List HTTP GET Response
* Schedule.List Curl Response
* Schedule.List Mos Response

```
{  
  "jobs": [  
    {  
      "id": 1,  
      "enable": true,  
      "timespec": "0 0 8 * * SUN,MON,TUE,WED,THU,FRI,SAT",  
      "calls": [  
        {  
          "method": "Switch.Set",  
          "params": {  
            "id": 0,  
            "on": false  
          }  
        }  
      ]  
    },  
    {  
      "id": 2,  
      "enable": true,  
      "timespec": "0 30 19 * * MON,TUE,WED,THU,FRI",  
      "calls": [  
        {  
          "method": "Switch.Set",  
          "params": {  
            "id": 0,  
            "on": true  
          }  
        }  
      ]  
    }  
  ],  
  "rev": 4  
}
```

```
{  
  "id": 1,  
  "src": "shellypro4pm-f008d1d8b8b8",  
  "params": {  
    "jobs": [  
      {  
        "id": 1,  
        "enable": true,  
        "timespec": "0 0 8 * * SUN,MON,TUE,WED,THU,FRI,SAT",  
        "calls": [  
          {  
            "method": "Switch.Set",  
            "params": {  
              "id": 0,  
              "on": false  
            }  
          }  
        ]  
      },  
      {  
        "id": 2,  
        "enable": true,  
        "timespec": "0 30 19 * * MON,TUE,WED,THU,FRI",  
        "calls": [  
          {  
            "method": "Switch.Set",  
            "params": {  
              "id": 0,  
              "on": true  
            }  
          }  
        ]  
      }  
    ],  
    "rev": 4  
  }  
}
```

```
{  
  "jobs": [  
    {  
      "id": 1,  
      "enable": true,  
      "timespec": "0 0 8 * * SUN,MON,TUE,WED,THU,FRI,SAT",  
      "calls": [  
        {  
          "method": "Switch.Set",  
          "params": {  
            "id": 0,  
            "on": false  
          }  
        }  
      ]  
    },  
    {  
      "id": 2,  
      "enable": true,  
      "timespec": "0 30 19 * * MON,TUE,WED,THU,FRI",  
      "calls": [  
        {  
          "method": "Switch.Set",  
          "params": {  
            "id": 0,  
            "on": true  
          }  
        }  
      ]  
    }  
  ],  
  "rev": 4  
}
```

* Schedule.Delete HTTP GET Request
* Schedule.Delete Curl Request
* Schedule.Delete Mos Request

```
http://192.168.33.1/rpc/Schedule.Delete?id=3
```

```
curl -X POST -d '{"id":1,"method":"Schedule.Delete","params":{"id":3}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Schedule.Delete '{"id":3}'
```

#### Response

* Schedule.Delete HTTP GET Response
* Schedule.Delete Curl Response
* Schedule.Delete Mos Response

```
{  
  "rev": 11  
}
```

```
{  
  "id": 1,  
  "src": "shellyplus1-a8032abe54dc",  
  "params": {  
    "rev": 11  
  }  
}
```

```
{  
  "rev": 11  
}
```

* Schedule.DeleteAll HTTP GET Request
* Schedule.DeleteAll Curl Request
* Schedule.DeleteAll Mos Request

```
http://192.168.33.1/rpc/Schedule.DeleteAll
```

```
curl -X POST -d '{"id":1,"method":"Schedule.DeleteAll"}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Schedule.DeleteAll
```

#### Response

* Schedule.DeleteAll HTTP GET Response
* Schedule.DeleteAll Curl Response
* Schedule.DeleteAll Mos Response

```
{  
  "rev": 11  
}
```

```
{  
  "id": 1,  
  "src": "shellyplus1-a8032abe54dc",  
  "params": {  
    "rev": 11  
  }  
}
```

```
{  
  "rev": 11  
}
```

* [Schedule Object Structure](#schedule-object-structure)
* [Schedule.Create](#schedulecreate)
* [Schedule.Update](#scheduleupdate)
* [Schedule.List](#schedulelist)
* [Schedule.Delete](#scheduledelete)
* [Schedule.DeleteAll](#scheduledeleteall)
* [Examples](#examples)
  + [Schedule.Create example](#schedulecreate-example)
  + [Schedule.Update example](#scheduleupdate-example)
  + [Schedule.List example](#schedulelist-example)
  + [Schedule.Delete example](#scheduledelete-example)
  + [Schedule.DeleteAll example](#scheduledeleteall-example)
