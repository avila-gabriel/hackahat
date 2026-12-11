## response.mcp_call_arguments.delta

Emitted when there is a delta (partial update) to the arguments of an MCP tool call.

### Schema

Schema name: `ResponseMCPCallArgumentsDeltaEvent`

- `delta: string`

  A JSON string containing the partial update to the arguments for the MCP tool call.

- `item_id: string`

  The unique identifier of the MCP tool call item being processed.

- `output_index: integer`

  The index of the output item in the response's output array.

- `sequence_number: integer`

  The sequence number of this event.

- `type: "response.mcp_call_arguments.delta"`

  The type of the event. Always 'response.mcp_call_arguments.delta'.

  - `"response.mcp_call_arguments.delta"`

### Example

```json
{
  "type": "response.mcp_call_arguments.delta",
  "output_index": 0,
  "item_id": "item-abc",
  "delta": "{",
  "sequence_number": 1
}
```

<a id="response.mcp_call_arguments.done"></a>
