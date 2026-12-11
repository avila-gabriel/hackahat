## response.shell_call_command.added

A streaming event that indicated a shell command was added to a tool call.

### Schema

Schema name: `ResponseShellCallCommandAddedStreamingEvent`

- `command: string`

  The shell command that was added.

- `command_index: integer`

  The index of the shell command that was added.

- `output_index: integer`

  The index of the output item that was updated.

- `sequence_number: integer`

  The sequence number of the event that was emitted.

- `type: "response.shell_call_command.added" (default: "response.shell_call_command.added")`

  The type of the event, always `response.shell_call_command.added`.

  - `"response.shell_call_command.added"`

### Example

```json
{
  "type": "response.shell_call_command.added",
  "sequence_number": 0,
  "output_index": 0,
  "command_index": 0,
  "command": "command"
}
```

<a id="response.shell_call_command.delta"></a>
