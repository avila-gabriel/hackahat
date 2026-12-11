## response.mcp_list_tools.in_progress

Emitted when the system is in the process of retrieving the list of available MCP tools.

### Schema

Schema name: `ResponseMCPListToolsInProgressEvent`

- `item_id: string`

  The ID of the MCP tool call item that is being processed.

- `output_index: integer`

  The index of the output item that is being processed.

- `sequence_number: integer`

  The sequence number of this event.

- `type: "response.mcp_list_tools.in_progress"`

  The type of the event. Always 'response.mcp_list_tools.in_progress'.

  - `"response.mcp_list_tools.in_progress"`

### Example

```json
{
  "type": "response.mcp_list_tools.in_progress",
  "sequence_number": 1,
  "output_index": 0,
  "item_id": "mcpl_682d4379df088191886b70f4ec39f90403937d5f622d7a90"
}
```

<a id="response.code_interpreter_call.in_progress"></a>
