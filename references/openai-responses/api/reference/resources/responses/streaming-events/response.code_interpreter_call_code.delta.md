## response.code_interpreter_call_code.delta

Emitted when a partial code snippet is streamed by the code interpreter.

### Schema

Schema name: `ResponseCodeInterpreterCallCodeDeltaEvent`

- `delta: string`

  The partial code snippet being streamed by the code interpreter.

- `item_id: string`

  The unique identifier of the code interpreter tool call item.

- `output_index: integer`

  The index of the output item in the response for which the code is being streamed.

- `sequence_number: integer`

  The sequence number of this event, used to order streaming events.

- `type: "response.code_interpreter_call_code.delta"`

  The type of the event. Always `response.code_interpreter_call_code.delta`.

  - `"response.code_interpreter_call_code.delta"`

### Example

```json
{
  "type": "response.code_interpreter_call_code.delta",
  "output_index": 0,
  "item_id": "ci_12345",
  "delta": "print('Hello, world')",
  "sequence_number": 1
}
```

<a id="response.code_interpreter_call_code.done"></a>
