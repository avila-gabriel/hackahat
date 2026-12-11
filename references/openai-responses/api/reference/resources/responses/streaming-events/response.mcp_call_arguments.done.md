## response.mcp_call_arguments.done

Emitted when the arguments for an MCP tool call are finalized.

### Schema

Schema name: `ResponseMCPCallArgumentsDoneEvent`

- `arguments: string`

  A JSON string containing the finalized arguments for the MCP tool call.

- `item_id: string`

  The unique identifier of the MCP tool call item being processed.

- `output_index: integer`

  The index of the output item in the response's output array.

- `sequence_number: integer`

  The sequence number of this event.

- `type: "response.mcp_call_arguments.done"`

  The type of the event. Always 'response.mcp_call_arguments.done'.

  - `"response.mcp_call_arguments.done"`

### Example

```json
{
  "type": "response.mcp_call_arguments.done",
  "output_index": 0,
  "item_id": "item-abc",
  "arguments": "{\"arg1\": \"value1\", \"arg2\": \"value2\"}",
  "sequence_number": 1
}
```

<a id="response.mcp_call.completed"></a>
