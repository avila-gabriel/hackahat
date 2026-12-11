## response.web_search_call.completed

Emitted when a web search call is completed.

### Schema

Schema name: `ResponseWebSearchCallCompletedEvent`

- `item_id: string`

  Unique ID for the output item associated with the web search call.

- `output_index: integer`

  The index of the output item that the web search call is associated with.

- `sequence_number: integer`

  The sequence number of the web search call being processed.

- `type: "response.web_search_call.completed"`

  The type of the event. Always `response.web_search_call.completed`.

  - `"response.web_search_call.completed"`

### Example

```json
{
  "type": "response.web_search_call.completed",
  "output_index": 0,
  "item_id": "ws_123",
  "sequence_number": 0
}
```

<a id="response.reasoning_summary_part.added"></a>
