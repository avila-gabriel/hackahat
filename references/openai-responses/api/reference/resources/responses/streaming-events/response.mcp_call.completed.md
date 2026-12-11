## response.mcp_call.completed

Emitted when an MCP  tool call has completed successfully.

### Schema

Schema name: `ResponseMCPCallCompletedEvent`

- `item_id: string`

  The ID of the MCP tool call item that completed.

- `output_index: integer`

  The index of the output item that completed.

- `sequence_number: integer`

  The sequence number of this event.

- `type: "response.mcp_call.completed"`

  The type of the event. Always 'response.mcp_call.completed'.

  - `"response.mcp_call.completed"`

### Example

```json
{
  "type": "response.mcp_call.completed",
  "sequence_number": 1,
  "item_id": "mcp_682d437d90a88191bf88cd03aae0c3e503937d5f622d7a90",
  "output_index": 0
}
```

<a id="response.mcp_call.failed"></a>
