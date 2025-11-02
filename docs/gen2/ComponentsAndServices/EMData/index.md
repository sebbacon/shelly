Version: 1.0

On this page

# EMData

The EMData component stores data from an energy meter. It uses `EMData` as RPC namespace and provides the methods:

* [`EMData.SetConfig`](#emdatasetconfig-example) to update the component's [configuration](#configuration)
* [`EMData.GetConfig`](#emdatagetconfig-example) to obtain the component's [configuration](#configuration)
* [`EMData.GetStatus`](#emdatagetstatus-example) to obtain the component's [status](#status)
* [`EMData.GetRecords`](#emdatagetrecords-example) to get saved emeter data time intervals
* [`EMData.GetData`](#emdatagetdata-example) to get saved emeter data values
* [`EMData.DeleteAllData`](#emdatadeletealldata-example) to delete all saved data
* [`EMData.ResetCounters`](#emdataresetcounters-example) to zero the total counters
* [`EMData.GetNetEnergies`](#emdatagetnetenergies-example) to get net energies

EMData components are identified with `emdata:<id>` in objects containing multiple component payloads.

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the EMData component instance |
| `config` | *object* | Configuration that the method takes |

*Find more about the config properties in [config section](#configuration)*

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the EMData component instance |

*Find the EMData.GetConfig response properties in [config section](#configuration)*

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the EMData component instance **Required** |

*Find more about the status response properties in [status section](#status)*

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the EMData component instance **Required** |
| `ts` | *number* | UNIX timestamp of the first interval. Used for selecting next data chunk when response is too large to fit in one call. Default is 0. **Optional** |

Parameters:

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

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the EMData component instance **Required** |

* Deletes all the data stored on the device, nullifies the perpetual counters.

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the EMData component instance **Required** |

* Reset the total counters for the specified component.

Parameters:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | Id of the EMData component instance **Required** |
| `ts` | *number* | UNIX timestamp of the first record. It must align with the first second of the selected time granularity **\***. **Required** |
| `end_ts` | *number* | UNIX timestamp of the last record to get (if available). Default is to get all available records, if the response is too big - it will be chunked. **Optional** |
| `period` | *number* | Period over which to accumulate energies, possible values are 300, 900, 1800, or 3600 **seconds**. **Required** |
| `add_keys` | *boolean* | If false will not print the keys array in the response. Default is true. **Optional** |

info

Usually `EMData.GetNetEnergies.data` will be an array containing a single object. There will be situations when the records will be interrupted (power loss) and then the array will contain more than one item.

note

**\*** `ts` - must align with the first second of the selected time granularity.

The first record starts on: `December 4, 2024 8:02:00 AM GMT` (UNIX ts - 1733299320).

* The selected period is `period=1800` seconds (30 min).
  The closest round and multiple number is `December 4, 2024 8:00:00 AM GMT` (UNIX ts - 1733299200) however, because this record is not available,
  the closest available ts is `December 4, 2024 8:30:00 AM GMT` (UNIX ts - 1733301000). This means the request must state `ts=1733301000`.
* Time stamps **not multiple** of the selected period are not supported:
  The selected period is `period=300` seconds (5 min).
  Invalid time stamps - `ts=1733299320`, `ts=1733299322`, `ts=1733299560`, `ts=1733299559`, `ts=1733299561`.

The `EMData` component doesn't have configuration options.

The status of the EMData component contains information about the perpetual counters and possible errors.

Parameters:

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
| `errors` | *array of type string* | Error condition occurred. May contain `database_error` or `ct_type_not_set`, (shown if the error is present). |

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

A [`StatusChange`](/gen2/General/Notifications#notifystatus) event of EMData is emitted when perpetual total active energy counters are saved to flash.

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

Alternatively to the RPC method GetData, the same data can be downloaded in CSV file by accessing a URL:

*http://`<device ip>`/emdata/`<id>`/data.csv*

Optional HTTP parameters `ts`, `end_ts` and `add_keys` may be used the same way as in [`EMData.GetData`](#emdatagetdata). See the [`example`](#csv-file-download-example) below.

* EMData.SetConfig HTTP GET Request
* EMData.SetConfig Curl Request
* EMData.SetConfig Mos Request

```
http://192.168.33.1/rpc/EMData.SetConfig?id=0&config={}
```

```
curl -X POST -d '{"id":1,"method":"EMData.SetConfig","params":{"id":0,"config":{}}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call EMData.SetConfig '{"id":0,"config":{}}'
```

#### Response

* EMData.SetConfig HTTP GET Response
* EMData.SetConfig Curl Response
* EMData.SetConfig Mos Response

```
{  
  "restart_required": false  
}
```

```
{  
  "id": 1,  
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

* EMData.GetConfig HTTP GET Request
* EMData.GetConfig Curl Request
* EMData.GetConfig Mos Request

```
http://192.168.33.1/rpc/EMData.GetConfig?id=0
```

```
curl -X POST -d '{"id":1,"method":"EMData.GetConfig","params":{"id":0}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call EMData.GetConfig '{"id":0}'
```

#### Response

* EMData.GetConfig HTTP GET Response
* EMData.GetConfig Curl Response
* EMData.GetConfig Mos Response

```
{}
```

```
{  
  "id": 1,  
  "params": {}  
}
```

```
{}
```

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
http://192.168.33.1/rpc/EMData.GetData?id=0&ts=1656356400&end_ts=1656356800
```

```
curl -X POST -d '{"id":1,"method":"EMData.GetData","params":{"id":0,"ts":1656356400,"end_ts":1656356800}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call EMData.GetData '{"id":0,"ts":1656356400,"end_ts":1656356800}'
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
  "next_record_ts": 1656357000  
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
    "next_record_ts": 1656357000  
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
  "next_record_ts": 1656357000  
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

* EMData.ResetCounters HTTP GET Request
* EMData.ResetCounters Curl Request
* EMData.ResetCounters Mos Request

```
http://192.168.33.1/rpc/EMData.ResetCounters?id=0
```

```
curl -X POST -d '{"id":1,"method":"EMData.ResetCounters","params":{"id":0}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call EMData.ResetCounters '{"id":0}'
```

#### Response

* EMData.ResetCounters HTTP GET Response
* EMData.ResetCounters Curl Response
* EMData.ResetCounters Mos Response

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

* EMData.GetNetEnergies HTTP GET Request
* EMData.GetNetEnergies Curl Request
* EMData.GetNetEnergies Mos Request

```
http://192.168.33.1/rpc/EMData.GetNetEnergies?id=0&ts=1720256400&period=300
```

```
curl -X POST -d '{"id":1,"method":"EMData.GetNetEnergies","params":{"id":0,"ts":1720256400,"period":300}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call EMData.GetNetEnergies '{"id":0,"ts":1720256400,"period":300}'
```

#### Response

* EMData.GetNetEnergies HTTP GET Response
* EMData.GetNetEnergies Curl Response
* EMData.GetNetEnergies Mos Response

```
{  
  "keys": [  
    "a_net_act_energy",  
    "b_net_act_energy",  
    "c_net_act_energy"  
  ],  
  "data": [  
    {  
      "ts": 1720256400,  
      "period": 300,  
      "values": [  
        [  
          -150.5384,  
          -150.5615,  
          -239.8302  
        ],  
        [  
          -150.5172,  
          -151.1119,  
          -238.9687  
        ]  
      ]  
    }  
  ],  
  "next_record_ts": 1725276720  
}
```

```
{  
  "id": 1,  
  "src": "shellypro3em-84cca87bf250",  
  "params": {  
    "keys": [  
      "a_net_act_energy",  
      "b_net_act_energy",  
      "c_net_act_energy"  
    ],  
    "data": [  
      {  
        "ts": 1720256400,  
        "period": 300,  
        "values": [  
          [  
            -150.5384,  
            -150.5615,  
            -239.8302  
          ],  
          [  
            -150.5172,  
            -151.1119,  
            -238.9687  
          ]  
        ]  
      }  
    ],  
    "next_record_ts": 1725276720  
  }  
}
```

```
{  
  "keys": [  
    "a_net_act_energy",  
    "b_net_act_energy",  
    "c_net_act_energy"  
  ],  
  "data": [  
    {  
      "ts": 1720256400,  
      "period": 300,  
      "values": [  
        [  
          -150.5384,  
          -150.5615,  
          -239.8302  
        ],  
        [  
          -150.5172,  
          -151.1119,  
          -238.9687  
        ]  
      ]  
    }  
  ],  
  "next_record_ts": 1725276720  
}
```

info

Data units are: Wh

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

* [Methods:](#methods)
  + [EMData.SetConfig](#emdatasetconfig)
  + [EMData.GetConfig](#emdatagetconfig)
  + [EMdata.GetStatus](#emdatagetstatus)
  + [EMdata.GetRecords](#emdatagetrecords)
  + [EMdata.GetData](#emdatagetdata)
  + [EMdata.DeleteAllData](#emdatadeletealldata)
  + [EMData.ResetCounters](#emdataresetcounters)
  + [EMData.GetNetEnergies](#emdatagetnetenergies)
* [Configuration](#configuration)
* [Status](#status)
* [Notifications](#notifications)
  + [Data](#data)
  + [StatusChange](#statuschange)
* [Modbus registers](#modbus-registers)
* [CSV file download](#csv-file-download)
* [Examples](#examples)
  + [EMData.SetConfig example](#emdatasetconfig-example)
  + [EMData.GetConfig example](#emdatagetconfig-example)
  + [EMData.GetStatus example](#emdatagetstatus-example)
  + [EMData.GetRecords example](#emdatagetrecords-example)
  + [EMData.GetData example](#emdatagetdata-example)
  + [EMData.DeleteAllData example](#emdatadeletealldata-example)
  + [EMData.ResetCounters example](#emdataresetcounters-example)
  + [EMData.GetNetEnergies example](#emdatagetnetenergies-example)
  + [Notifications example](#notifications-example)
  + [CSV file download example](#csv-file-download-example)
