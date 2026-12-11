## response.shell_call_output_content.delta

A streaming event that indicated shell call output was incrementally added.

### Schema

Schema name: `ResponseShellCallOutputContentDeltaStreamingEvent`

- `command_index: integer`

  The index of the shell command that produced output.

- `delta: object { stderr, stdout }`

  The stdout/stderr delta that was emitted.

  - `stderr: optional string`

    The stderr delta that was emitted.

  - `stdout: optional string`

    The stdout delta that was emitted.

- `item_id: string`

  The ID of the output item that was updated.

- `output_index: integer`

  The index of the output item that was updated.

- `sequence_number: integer`

  The sequence number of the event that was emitted.

- `type: "response.shell_call_output_content.delta" (default: "response.shell_call_output_content.delta")`

  The type of the event, always `response.shell_call_output_content.delta`.

  - `"response.shell_call_output_content.delta"`

### Example

```json
{
  "type": "response.shell_call_output_content.delta",
  "sequence_number": 0,
  "item_id": "item_id",
  "output_index": 0,
  "command_index": 0,
  "delta": {
    "stdout": "stdout",
    "stderr": "stderr"
  }
}
```

<a id="response.shell_call_output_content.done"></a>
