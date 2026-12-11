## response.code_interpreter_call.interpreting

Emitted when the code interpreter is actively interpreting the code snippet.

### Schema

Schema name: `ResponseCodeInterpreterCallInterpretingEvent`

- `item_id: string`

  The unique identifier of the code interpreter tool call item.

- `output_index: integer`

  The index of the output item in the response for which the code interpreter is interpreting code.

- `sequence_number: integer`

  The sequence number of this event, used to order streaming events.

- `type: "response.code_interpreter_call.interpreting"`

  The type of the event. Always `response.code_interpreter_call.interpreting`.

  - `"response.code_interpreter_call.interpreting"`

### Example

```json
{
  "type": "response.code_interpreter_call.interpreting",
  "output_index": 4,
  "item_id": "ci_12345",
  "sequence_number": 1
}
```

<a id="response.code_interpreter_call.completed"></a>
