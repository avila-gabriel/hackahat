## response.file_search_call.searching

Emitted when a file search is currently searching.

### Schema

Schema name: `ResponseFileSearchCallSearchingEvent`

- `item_id: string`

  The ID of the output item that the file search call is initiated.

- `output_index: integer`

  The index of the output item that the file search call is searching.

- `sequence_number: integer`

  The sequence number of this event.

- `type: "response.file_search_call.searching"`

  The type of the event. Always `response.file_search_call.searching`.

  - `"response.file_search_call.searching"`

### Example

```json
{
  "type": "response.file_search_call.searching",
  "output_index": 0,
  "item_id": "fs_123",
  "sequence_number": 1
}
```

<a id="response.file_search_call.completed"></a>
