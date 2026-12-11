## response.shell_call_command.delta

A streaming event that indicated a shell command was incrementally updated.

### Schema

Schema name: `ResponseShellCallCommandDeltaStreamingEvent`

- `command_index: integer`

  The index of the shell command that was updated.

- `delta: string`

  The shell command delta that was appended.

- `output_index: integer`

  The index of the output item that was updated.

- `sequence_number: integer`

  The sequence number of the event that was emitted.

- `type: "response.shell_call_command.delta" (default: "response.shell_call_command.delta")`

  The type of the event, always `response.shell_call_command.delta`.

  - `"response.shell_call_command.delta"`

- `obfuscation: optional string`

  An obfuscation string that was added to pad the event payload.

### Example

```json
{
  "type": "response.shell_call_command.delta",
  "sequence_number": 0,
  "output_index": 0,
  "command_index": 0,
  "delta": "delta",
  "obfuscation": "obfuscation"
}
```

<a id="response.shell_call_command.done"></a>
