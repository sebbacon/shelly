This is documentation for Shelly Technical Documentation **0.14**, which is no longer actively maintained.

For up-to-date documentation, see the **[latest version](/gen2/ComponentsAndServices/EMData)** (1.0).

Version: 0.14

On this page

# EMData

The EMData component stores data from an energy meter. It uses `EMData` as RPC namespace and provides the methods:

* [`EMData.GetStatus`](#emdatagetstatus-example) to obtain the component's [status](#status)
* [`EMData.GetRecords`](#emdatagetrecords-example) to get saved emeter data time intervals
* [`EMData.GetData`](#emdatagetdata-example) to get saved emeter data values
* [`EMData.DeleteAllData`](#emdatadeletealldata-example) to delete all saved data

EMData components are identified with `emdata:<id>` in objects containing multiple component payloads.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the EMData component instance **Required** |

*Find more about the status response properties in [status section](#status)*

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the EMData component instance **Required** |
| `ts` | *number* | UNIX timestamp of the first interval. Used for selecting next data chunk when response is too large to fit in one call. Default is 0. **Optional** |

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the EMData component instance **Required** |
| `ts` | *number* | UNIX timestamp of the first record. Any record with data having timestamp between `ts` and `end_ts` will be retrieved. **Required** |
| `end_ts` | *number* | UNIX timestamp of the last record to get (if available). If response is too big, it will be chunked. Default is to get all available records without limit. **Optional** |
| `add_keys` | *boolean* | If false will not print the keys array in the response. Default is true. **Optional** |

info

Type of data structure returned is:

```
namespace EMData {  
  
   interface DataKey {  
      ts: number;  
      period: string;  
      values: number[][];  
   }  
  
   export interface GetDataResult {  
      keys?: string[];  
      data: DataKey[];  
   }  
}
```

Usually `EMData.data` will be an array containing a single object. There will be situations when the records will be interrupted (power loss) and then the array will contain more than one item.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the EMData component instance **Required** |

* Deletes all the data stored on the device, nullifies the perpetual counters.

The status of the EMData component contains information about the perpetual counters and possible errors.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the EMData component instance |
| `a_total_act_energy` | *number* | Total active energy on phase A, Wh |
| `a_total_act_ret_energy` | *number* | Total active returned energy on phase A, Wh |
| `b_total_act_energy` | *number* | Total active energy on phase B, Wh |
| `b_total_act_ret_energy` | *number* | Total active returned energy on phase B, Wh |
| `c_total_act_energy` | *number* | Total active energy on phase C, Wh |
| `c_total_act_ret_energy` | *number* | Total active returned energy on phase C, Wh |
| `total_act` | *number* | Total active energy on all phases, Wh |
| `total_act_ret` | *number* | Total active returned energy on all phases, Wh |
| `errors` | *array of type string* | Error condition occurred. May contain `database_error`, (shown if the error is present). |

This notification is triggered whenever data is saved to device flash. Format of the data is the same as EMData.GetData response. See the [example](#notifications-example) below.

* `method`: "NotifyEvent"
* `params`:
  + `ts`: number, UNIX timestamp
  + `event`: `"data"`
  + `component`: id of the EMData component
  + `data`: array of objects:
    - `ts`: UNIX timestamp
    - `period`: Period of aggregated data
    - `values`: array of type number, data values corresponding to `keys` array of GetData method

A [`StatusChange`](/gen2/0.14/General/Notifications#notifystatus) event of EMData is emitted when perpetual total active energy counters are saved to flash.

| Address | Type | Description |
| --- | --- | --- |
| 31160 | uint32 | Timestamp of the last update |
| 31162 | float | Total active energy accumulated for all phases - perpetual count, Wh |
| 31164 | float | Total active returned energy accumulated for all phases - perpetual count, Wh |
| 31166 |  | 4 registers reserved |
| 31170 | float | Phase A total active energy, Wh |
| 31172 | float | Phase A fundamental active energy, Wh |
| 31174 | float | Phase A total active returned energy, Wh |
| 31176 | float | Phase A fundamental active returned energy, Wh |
| 31178 | float | Phase A lagging reactive energy, VARh |
| 31180 | float | Phase A leading reactive energy, VARh |
| 31182 | float | Phase A total active energy - perpetual count, Wh |
| 31184 | float | Phase A total active returned energy - perpetual count, Wh |
| 31186 |  | 4 registers reserved |
| 31190 | float | Phase B total active energy, Wh |
| 31192 | float | Phase B fundamental active energy, Wh |
| 31194 | float | Phase B total active returned energy, Wh |
| 31196 | float | Phase B fundamental active returned energy, Wh |
| 31198 | float | Phase B lagging reactive energy, VARh |
| 31200 | float | Phase B leading reactive energy, VARh |
| 31202 | float | Phase B total active energy - perpetual count, Wh |
| 31204 | float | Phase B total active returned energy - perpetual count, Wh |
| 31206 |  | 4 registers reserved |
| 31210 | float | Phase C total active energy, Wh |
| 31212 | float | Phase C fundamental active energy, Wh |
| 31214 | float | Phase C total active returned energy, Wh |
| 31216 | float | Phase C fundamental active returned energy, Wh |
| 31218 | float | Phase C lagging reactive energy, VARh |
| 31220 | float | Phase C leading reactive energy, VARh |
| 31222 | float | Phase C total active energy - perpetual count, Wh |
| 31224 | float | Phase C total active returned energy - perpetual count, Wh |
| 31226 |  | 4 registers reserved |

If there is a second EMData component on the device, its corresponding registers addresses are calculated by adding 70 to the address in the table above.

Alternatively to the RPC method GetData, the same data can be downloaded in CSV file by calling HTTP url:

*http://`<device ip>`/emdata/`<id>`/data.csv*

Optional HTTP parameters `ts`, `end_ts` and `add_keys` may be used the same way as in [`EMData.GetData`](#emdatagetdata). See the [`example`](#csv-file-download-example) below.

* EMData.GetStatus HTTP GET Request
* EMData.GetStatus Curl Request
* EMData.GetStatus Mos Request

```
http://192.168.33.1/rpc/EMData.GetStatus?id=0
```

```
curl -X POST -d '{"id":1,"method":"EMData.GetStatus","params":{"id":0}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call EMData.GetStatus '{"id":0}'
```

#### Response

* EMData.GetStatus HTTP GET Response
* EMData.GetStatus Curl Response
* EMData.GetStatus Mos Response

```
{  
  "id": 0,  
  "a_total_act_energy": 0,  
  "a_total_act_ret_energy": 0,  
  "b_total_act_energy": 0,  
  "b_total_act_ret_energy": 0,  
  "c_total_act_energy": 0,  
  "c_total_act_ret_energy": 0,  
  "total_act": 0,  
  "total_act_ret": 0  
}
```

```
{  
  "id": 1,  
  "src": "shellypro3em-84cca87bf250",  
  "params": {  
    "id": 0,  
    "a_total_act_energy": 0,  
    "a_total_act_ret_energy": 0,  
    "b_total_act_energy": 0,  
    "b_total_act_ret_energy": 0,  
    "c_total_act_energy": 0,  
    "c_total_act_ret_energy": 0,  
    "total_act": 0,  
    "total_act_ret": 0  
  }  
}
```

```
{  
  "id": 0,  
  "a_total_act_energy": 0,  
  "a_total_act_ret_energy": 0,  
  "b_total_act_energy": 0,  
  "b_total_act_ret_energy": 0,  
  "c_total_act_energy": 0,  
  "c_total_act_ret_energy": 0,  
  "total_act": 0,  
  "total_act_ret": 0  
}
```

* EMData.GetRecords HTTP GET Request
* EMData.GetRecords Curl Request
* EMData.GetRecords Mos Request

```
http://192.168.33.1/rpc/EMData.GetRecords?id=0&ts=0
```

```
curl -X POST -d '{"id":1,"method":"EMData.GetRecords","params":{"id":0,"ts":0}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call EMData.GetRecords '{"id":0,"ts":0}'
```

#### Response

* EMData.GetRecords HTTP GET Response
* EMData.GetRecords Curl Response
* EMData.GetRecords Mos Response

```
{  
  "data_blocks": [  
    {  
      "ts": 1657739460,  
      "period": 60,  
      "records": 1  
    },  
    {  
      "ts": 180,  
      "period": 60,  
      "records": 1  
    },  
    {  
      "ts": 1657739580,  
      "period": 60,  
      "records": 2  
    }  
  ]  
}
```

```
{  
  "id": 1,  
  "src": "shellypro3em-84cca87bf250",  
  "params": {  
    "data_blocks": [  
      {  
        "ts": 1657739460,  
        "period": 60,  
        "records": 1  
      },  
      {  
        "ts": 180,  
        "period": 60,  
        "records": 1  
      },  
      {  
        "ts": 1657739580,  
        "period": 60,  
        "records": 2  
      }  
    ]  
  }  
}
```

```
{  
  "data_blocks": [  
    {  
      "ts": 1657739460,  
      "period": 60,  
      "records": 1  
    },  
    {  
      "ts": 180,  
      "period": 60,  
      "records": 1  
    },  
    {  
      "ts": 1657739580,  
      "period": 60,  
      "records": 2  
    }  
  ]  
}
```

* EMData.GetData HTTP GET Request
* EMData.GetData Curl Request
* EMData.GetData Mos Request

```
http://192.168.33.1/rpc/EMData.GetData?id=0&ts=1656356400&minutes=5
```

```
curl -X POST -d '{"id":1,"method":"EMData.GetData","params":{"id":0,"ts":1656356400,"minutes":5}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call EMData.GetData '{"id":0,"ts":1656356400,"minutes":5}'
```

#### Response

* EMData.GetData HTTP GET Response
* EMData.GetData Curl Response
* EMData.GetData Mos Response

```
{  
  "keys": [  
    "a_total_act_energy",  
    "a_fund_act_energy",  
    "a_total_act_ret_energy",  
    "a_fund_act_ret_energy",  
    "a_lag_react_energy",  
    "a_lead_react_energy",  
    "a_max_act_power",  
    "a_min_act_power",  
    "a_max_aprt_power",  
    "a_min_aprt_power",  
    "a_max_voltage",  
    "a_min_voltage",  
    "a_avg_voltage",  
    "a_max_current",  
    "a_min_current",  
    "a_avg_current",  
    "b_total_act_energy",  
    "b_fund_act_energy",  
    "b_total_act_ret_energy",  
    "b_fund_act_ret_energy",  
    "b_lag_react_energy",  
    "b_lead_react_energy",  
    "b_max_act_power",  
    "b_min_act_power",  
    "b_max_aprt_power",  
    "b_min_aprt_power",  
    "b_max_voltage",  
    "b_min_voltage",  
    "b_avg_voltage",  
    "b_max_current",  
    "b_min_current",  
    "b_avg_current",  
    "c_total_act_energy",  
    "c_fund_act_energy",  
    "c_total_act_ret_energy",  
    "c_fund_act_ret_energy",  
    "c_lag_react_energy",  
    "c_lead_react_energy",  
    "c_max_act_power",  
    "c_min_act_power",  
    "c_max_aprt_power",  
    "c_min_aprt_power",  
    "c_max_voltage",  
    "c_min_voltage",  
    "c_avg_voltage",  
    "c_max_current",  
    "c_min_current",  
    "c_avg_current",  
    "n_max_current",  
    "n_min_current",  
    "n_avg_current"  
  ],  
  "data": [  
    {  
      "ts": 0,  
      "period": 60,  
      "values": [  
        [  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0  
        ],  
        [  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0  
        ]  
      ]  
    }  
  ],  
  "next_record_ts": 1656356520  
}
```

```
{  
  "id": 1,  
  "src": "shellypro3em-84cca87bf250",  
  "params": {  
    "keys": [  
      "a_total_act_energy",  
      "a_fund_act_energy",  
      "a_total_act_ret_energy",  
      "a_fund_act_ret_energy",  
      "a_lag_react_energy",  
      "a_lead_react_energy",  
      "a_max_act_power",  
      "a_min_act_power",  
      "a_max_aprt_power",  
      "a_min_aprt_power",  
      "a_max_voltage",  
      "a_min_voltage",  
      "a_avg_voltage",  
      "a_max_current",  
      "a_min_current",  
      "a_avg_current",  
      "b_total_act_energy",  
      "b_fund_act_energy",  
      "b_total_act_ret_energy",  
      "b_fund_act_ret_energy",  
      "b_lag_react_energy",  
      "b_lead_react_energy",  
      "b_max_act_power",  
      "b_min_act_power",  
      "b_max_aprt_power",  
      "b_min_aprt_power",  
      "b_max_voltage",  
      "b_min_voltage",  
      "b_avg_voltage",  
      "b_max_current",  
      "b_min_current",  
      "b_avg_current",  
      "c_total_act_energy",  
      "c_fund_act_energy",  
      "c_total_act_ret_energy",  
      "c_fund_act_ret_energy",  
      "c_lag_react_energy",  
      "c_lead_react_energy",  
      "c_max_act_power",  
      "c_min_act_power",  
      "c_max_aprt_power",  
      "c_min_aprt_power",  
      "c_max_voltage",  
      "c_min_voltage",  
      "c_avg_voltage",  
      "c_max_current",  
      "c_min_current",  
      "c_avg_current",  
      "n_max_current",  
      "n_min_current",  
      "n_avg_current"  
    ],  
    "data": [  
      {  
        "ts": 0,  
        "period": 60,  
        "values": [  
          [  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0  
          ],  
          [  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0,  
            0  
          ]  
        ]  
      }  
    ],  
    "next_record_ts": 1656356520  
  }  
}
```

```
{  
  "keys": [  
    "a_total_act_energy",  
    "a_fund_act_energy",  
    "a_total_act_ret_energy",  
    "a_fund_act_ret_energy",  
    "a_lag_react_energy",  
    "a_lead_react_energy",  
    "a_max_act_power",  
    "a_min_act_power",  
    "a_max_aprt_power",  
    "a_min_aprt_power",  
    "a_max_voltage",  
    "a_min_voltage",  
    "a_avg_voltage",  
    "a_max_current",  
    "a_min_current",  
    "a_avg_current",  
    "b_total_act_energy",  
    "b_fund_act_energy",  
    "b_total_act_ret_energy",  
    "b_fund_act_ret_energy",  
    "b_lag_react_energy",  
    "b_lead_react_energy",  
    "b_max_act_power",  
    "b_min_act_power",  
    "b_max_aprt_power",  
    "b_min_aprt_power",  
    "b_max_voltage",  
    "b_min_voltage",  
    "b_avg_voltage",  
    "b_max_current",  
    "b_min_current",  
    "b_avg_current",  
    "c_total_act_energy",  
    "c_fund_act_energy",  
    "c_total_act_ret_energy",  
    "c_fund_act_ret_energy",  
    "c_lag_react_energy",  
    "c_lead_react_energy",  
    "c_max_act_power",  
    "c_min_act_power",  
    "c_max_aprt_power",  
    "c_min_aprt_power",  
    "c_max_voltage",  
    "c_min_voltage",  
    "c_avg_voltage",  
    "c_max_current",  
    "c_min_current",  
    "c_avg_current",  
    "n_max_current",  
    "n_min_current",  
    "n_avg_current"  
  ],  
  "data": [  
    {  
      "ts": 0,  
      "period": 60,  
      "values": [  
        [  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0  
        ],  
        [  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0,  
          0  
        ]  
      ]  
    }  
  ],  
  "next_record_ts": 1656356520  
}
```

info

Data units are: Wh, VAh, VARh, W, V, A; For n\_isum\_mismatch: 0/1

* EMData.DeleteAllData HTTP GET Request
* EMData.DeleteAllData Curl Request
* EMData.DeleteAllData Mos Request

```
http://192.168.33.1/rpc/EMData.DeleteAllData?id=0
```

```
curl -X POST -d '{"id":1,"method":"EMData.DeleteAllData","params":{"id":0}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call EMData.DeleteAllData '{"id":0}'
```

#### Response

* EMData.DeleteAllData HTTP GET Response
* EMData.DeleteAllData Curl Response
* EMData.DeleteAllData Mos Response

```
null
```

```
{  
  "id": 1,  
  "src": "shellypro3em-84cca87bf250",  
  "params": null  
}
```

```
null
```

* When data is saved to the database in device flash memory:

> Example:
>
> Notify that new data is saved.
>
> ```
> {  
>    "src": "shellypro3em-f008d1d8b8b8",  
>    "dst": "user_1",  
>    "method": "NotifyEvent",  
>    "params": {  
>       "ts": 1631266595.43,  
>       "events": [  
>         {  
>           "component":"emdata:0",  
>           "id":0,  
>           "event":"data",  
>           "ts":1631266595.43,  
>           "data":[  
>               {  
>                 "ts":0,  
>                 "period":60,  
>                 "values":[  
>                   [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]  
>                 ]  
>               }  
>           ],  
>         }        
>       ]  
>    }  
> }
> ```

> Example 1:
>
> Using curl GET to download CSV data with header row.
>
> ```
> curl -OJ http://192.168.33.1/emdata/0/data.csv?add_keys=true
> ```

> Example 2:
>
> Using curl POST to download CSV data from 2022-01-01 00:00:00 to 2023-01-01 00:00:00 UTC.
>
> ```
> curl -OJ -X POST -d "add_keys=true&ts=1640995200&end_ts=1672531200" http://192.168.33.1/emdata/0/data.csv
> ```

* [Methods:](#methods)
  + [EMdata.GetStatus](#emdatagetstatus)
  + [EMdata.GetRecords](#emdatagetrecords)
  + [EMdata.GetData](#emdatagetdata)
  + [EMdata.DeleteAllData](#emdatadeletealldata)
* [Status](#status)
* [Notifications](#notifications)
  + [Data](#data)
  + [StatusChange](#statuschange)
* [Modbus registers](#modbus-registers)
* [CSV file download](#csv-file-download)
* [Examples](#examples)
  + [EMData.GetStatus example](#emdatagetstatus-example)
  + [EMData.GetRecords example](#emdatagetrecords-example)
  + [EMData.GetData example](#emdatagetdata-example)
  + [EMData.DeleteAllData example](#emdatadeletealldata-example)
  + [Notifications example](#notifications-example)
  + [CSV file download example](#csv-file-download-example)
