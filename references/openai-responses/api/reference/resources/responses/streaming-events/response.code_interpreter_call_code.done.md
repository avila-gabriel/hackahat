## response.code_interpreter_call_code.done

Emitted when the code snippet is finalized by the code interpreter.

### Schema

Schema name: `ResponseCodeInterpreterCallCodeDoneEvent`

- `code: string`

  The final code snippet output by the code interpreter.

- `item_id: string`

  The unique identifier of the code interpreter tool call item.

- `output_index: integer`

  The index of the output item in the response for which the code is finalized.

- `sequence_number: integer`

  The sequence number of this event, used to order streaming events.

- `type: "response.code_interpreter_call_code.done"`

  The type of the event. Always `response.code_interpreter_call_code.done`.

  - `"response.code_interpreter_call_code.done"`

### Example

```json
{
  "type": "response.code_interpreter_call_code.done",
  "output_index": 3,
  "item_id": "ci_12345",
  "code": "print('done')",
  "sequence_number": 1
}
```

<a id="response.output_text.annotation.added"></a>
