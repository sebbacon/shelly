Version: 1.0

On this page

# Virtual Components

caution

Available as preview since `1.1.0-beta3`. The API is subject to change.

note

Available only for Gen3 and Gen2 Pro\* devices.

`Virtual` components are a subset of [`dynamic components`](/gen2/DynamicComponents/) that allow the user to interact with scripts.

Creation and deletion of components is done through 2 methods from the `Virtual` namespace.

* [`Virtual.Add`](#virtualadd) to create new virtual component
* [`Virtual.Delete`](#virtualdelete) to remove existing virtual component

There is a limit of 10 instances per device.

A list with all virtual components can be fetched only by [`Shelly.GetComponents`](/gen2/ComponentsAndServices/Shelly#shellygetcomponents) method.

Available virtual components:

* [Boolean](/gen2/DynamicComponents/Virtual/Boolean)
* [Number](/gen2/DynamicComponents/Virtual/Number)
* [Text](/gen2/DynamicComponents/Virtual/Text)
* [Enum](/gen2/DynamicComponents/Virtual/Enum)
* [Group](/gen2/DynamicComponents/Virtual/Group)
* [Button](/gen2/DynamicComponents/Virtual/Button)

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `type` | *string* | The type of virtual component to be created. Range of values: `boolean`, `text`, `number`, `enum`, `group`, `button`. **Required** |
| `config` | *object* | Configuration to be used for the new component. **Optional** |
| `id` | *number* | ID for the new component. Accepted range: `[200..299]`. **Optional**. If omitted, the first free ID will be used. If the desired ID is not available, an error will be returned. |

The result from calling this method is a JSON object, with an id on success, otherwise it will return an error.

Received attributes:

| Property | Type | Description |
| --- | --- | --- |
| `id` | *number* | ID of the newly created component. |

Properties:

| Property | Type | Description |
| --- | --- | --- |
| `key` | *string* | Component key (in format `<type>:<cid>`, for example `boolean:200`). **Required** |

The result from calling this method is `null` on success, otherwise it will return an error.

* Virtual.Add HTTP GET Request
* Virtual.Add Curl Request
* Virtual.Add Mos Request

```
http://192.168.33.1/rpc/Virtual.Add?type="boolean"
```

```
curl -X POST -d '{"id":1,"method":"Virtual.Add","params":{"type":"boolean"}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Virtual.Add '{"type":"boolean"}'
```

#### Response

* Virtual.Add HTTP GET Response
* Virtual.Add Curl Response
* Virtual.Add Mos Response

```
{  
  "id": 200  
}
```

```
{  
  "id": 1,  
  "src": "shelly1pmminig3-84fce63fe000",  
  "params": {  
    "id": 200  
  }  
}
```

```
{  
  "id": 200  
}
```

* Virtual.Delete HTTP GET Request
* Virtual.Delete Curl Request
* Virtual.Delete Mos Request

```
http://192.168.33.1/rpc/Virtual.Delete?key="boolean:200"
```

```
curl -X POST -d '{"id":1,"method":"Virtual.Delete","params":{"key":"boolean:200"}}' http://${SHELLY}/rpc
```

```
mos --port ${PORT} call Virtual.Delete '{"key":"boolean:200"}'
```

#### Response

* Virtual.Delete HTTP GET Response
* Virtual.Delete Curl Response
* Virtual.Delete Mos Response

```
null
```

```
{  
  "id": 1,  
  "src": "shelly1pmminig3-84fce63fe000",  
  "params": null  
}
```

```
null
```

* [Methods](#methods)
  + [Virtual.Add](#virtualadd)
  + [Virtual.Delete](#virtualdelete)
* [Examples](#examples)
  + [Virtual.Add example](#virtualadd-example)
  + [Virtual.Delete example](#virtualdelete-example)
