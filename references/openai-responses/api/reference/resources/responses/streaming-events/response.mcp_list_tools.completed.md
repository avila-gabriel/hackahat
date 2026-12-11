## response.mcp_list_tools.completed

Emitted when the list of available MCP tools has been successfully retrieved.

### Schema

Schema name: `ResponseMCPListToolsCompletedEvent`

- `item_id: string`

  The ID of the MCP tool call item that produced this output.

- `output_index: integer`

  The index of the output item that was processed.

- `sequence_number: integer`

  The sequence number of this event.

- `type: "response.mcp_list_tools.completed"`

  The type of the event. Always 'response.mcp_list_tools.completed'.

  - `"response.mcp_list_tools.completed"`

### Example

```json
{
  "type": "response.mcp_list_tools.completed",
  "sequence_number": 1,
  "output_index": 0,
  "item_id": "mcpl_682d4379df088191886b70f4ec39f90403937d5f622d7a90"
}
```

<a id="response.mcp_list_tools.failed"></a>
