## response.mcp_call.failed

Emitted when an MCP  tool call has failed.

### Schema

Schema name: `ResponseMCPCallFailedEvent`

- `item_id: string`

  The ID of the MCP tool call item that failed.

- `output_index: integer`

  The index of the output item that failed.

- `sequence_number: integer`

  The sequence number of this event.

- `type: "response.mcp_call.failed"`

  The type of the event. Always 'response.mcp_call.failed'.

  - `"response.mcp_call.failed"`

### Example

```json
{
  "type": "response.mcp_call.failed",
  "sequence_number": 1,
  "item_id": "mcp_682d437d90a88191bf88cd03aae0c3e503937d5f622d7a90",
  "output_index": 0
}
```

<a id="response.mcp_call.in_progress"></a>
