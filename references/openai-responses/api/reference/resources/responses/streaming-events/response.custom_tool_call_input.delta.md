## response.custom_tool_call_input.delta

Event representing a delta (partial update) to the input of a custom tool call.

### Schema

Schema name: `ResponseCustomToolCallInputDeltaEvent`

- `delta: string`

  The incremental input data (delta) for the custom tool call.

- `item_id: string`

  Unique identifier for the API item associated with this event.

- `output_index: integer`

  The index of the output this delta applies to.

- `sequence_number: integer`

  The sequence number of this event.

- `type: "response.custom_tool_call_input.delta"`

  The event type identifier.

  - `"response.custom_tool_call_input.delta"`

### Example

```json
{
  "type": "response.custom_tool_call_input.delta",
  "sequence_number": 1,
  "output_index": 0,
  "item_id": "ctc_1234567890abcdef",
  "delta": "partial input text"
}
```

<a id="response.custom_tool_call_input.done"></a>
