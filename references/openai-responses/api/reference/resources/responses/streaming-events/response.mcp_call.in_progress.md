## response.mcp_call.in_progress

Emitted when an MCP  tool call is in progress.

### Schema

Schema name: `ResponseMCPCallInProgressEvent`

- `item_id: string`

  The unique identifier of the MCP tool call item being processed.

- `output_index: integer`

  The index of the output item in the response's output array.

- `sequence_number: integer`

  The sequence number of this event.

- `type: "response.mcp_call.in_progress"`

  The type of the event. Always 'response.mcp_call.in_progress'.

  - `"response.mcp_call.in_progress"`

### Example

```json
{
  "type": "response.mcp_call.in_progress",
  "sequence_number": 1,
  "output_index": 0,
  "item_id": "mcp_682d437d90a88191bf88cd03aae0c3e503937d5f622d7a90"
}
```

<a id="response.mcp_list_tools.completed"></a>
