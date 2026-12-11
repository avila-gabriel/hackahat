## response.mcp_list_tools.failed

Emitted when the attempt to list available MCP tools has failed.

### Schema

Schema name: `ResponseMCPListToolsFailedEvent`

- `item_id: string`

  The ID of the MCP tool call item that failed.

- `output_index: integer`

  The index of the output item that failed.

- `sequence_number: integer`

  The sequence number of this event.

- `type: "response.mcp_list_tools.failed"`

  The type of the event. Always 'response.mcp_list_tools.failed'.

  - `"response.mcp_list_tools.failed"`

### Example

```json
{
  "type": "response.mcp_list_tools.failed",
  "sequence_number": 1,
  "output_index": 0,
  "item_id": "mcpl_682d4379df088191886b70f4ec39f90403937d5f622d7a90"
}
```

<a id="response.mcp_list_tools.in_progress"></a>
