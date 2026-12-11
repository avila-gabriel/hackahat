## response.shell_call_command.done

A streaming event that indicated a shell command was completed.

### Schema

Schema name: `ResponseShellCallCommandDoneStreamingEvent`

- `command: string`

  The final shell command that was emitted.

- `command_index: integer`

  The index of the shell command that was completed.

- `output_index: integer`

  The index of the output item that was updated.

- `sequence_number: integer`

  The sequence number of the event that was emitted.

- `type: "response.shell_call_command.done" (default: "response.shell_call_command.done")`

  The type of the event, always `response.shell_call_command.done`.

  - `"response.shell_call_command.done"`

### Example

```json
{
  "type": "response.shell_call_command.done",
  "sequence_number": 0,
  "output_index": 0,
  "command_index": 0,
  "command": "command"
}
```

<a id="response.shell_call_output_content.delta"></a>
