## response.file_search_call.in_progress

Emitted when a file search call is initiated.

### Schema

Schema name: `ResponseFileSearchCallInProgressEvent`

- `item_id: string`

  The ID of the output item that the file search call is initiated.

- `output_index: integer`

  The index of the output item that the file search call is initiated.

- `sequence_number: integer`

  The sequence number of this event.

- `type: "response.file_search_call.in_progress"`

  The type of the event. Always `response.file_search_call.in_progress`.

  - `"response.file_search_call.in_progress"`

### Example

```json
{
  "type": "response.file_search_call.in_progress",
  "output_index": 0,
  "item_id": "fs_123",
  "sequence_number": 1
}
```

<a id="response.file_search_call.searching"></a>
