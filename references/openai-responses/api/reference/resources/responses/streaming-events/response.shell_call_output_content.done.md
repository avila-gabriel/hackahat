## response.shell_call_output_content.done

A streaming event that indicated shell call output was completed.

### Schema

Schema name: `ResponseShellCallOutputContentDoneStreamingEvent`

- `command_index: integer`

  The index of the shell command that produced output.

- `item_id: string`

  The ID of the output item that was updated.

- `output: array of object { outcome, stderr, stdout, created_by }`

  The output contents emitted for the shell command.

  - `outcome: Timeout { type }  or Exit { exit_code, type }`

    Represents either an exit outcome (with an exit code) or a timeout outcome for a shell call output chunk.

    - `Timeout object { type }`

      Indicates that the shell call exceeded its configured time limit.

      - `type: "timeout" (default: "timeout")`

        The outcome type. Always `timeout`.

        - `"timeout"`

    - `Exit object { exit_code, type }`

      Indicates that the shell commands finished and returned an exit code.

      - `exit_code: integer`

        Exit code from the shell process.

      - `type: "exit" (default: "exit")`

        The outcome type. Always `exit`.

        - `"exit"`

  - `stderr: string`

    The standard error output that was captured.

  - `stdout: string`

    The standard output that was captured.

  - `created_by: optional string`

    The identifier of the actor that created the item.

- `output_index: integer`

  The index of the output item that was updated.

- `sequence_number: integer`

  The sequence number of the event that was emitted.

- `type: "response.shell_call_output_content.done" (default: "response.shell_call_output_content.done")`

  The type of the event, always `response.shell_call_output_content.done`.

  - `"response.shell_call_output_content.done"`

### Example

```json
{
  "type": "response.shell_call_output_content.done",
  "sequence_number": 0,
  "item_id": "item_id",
  "output_index": 0,
  "command_index": 0,
  "output": [
    {
      "stdout": "stdout",
      "stderr": "stderr",
      "outcome": {
        "type": "timeout"
      },
      "created_by": "created_by"
    }
  ]
}
```
