## response.code_interpreter_call.completed

Emitted when the code interpreter call is completed.

### Schema

Schema name: `ResponseCodeInterpreterCallCompletedEvent`

- `item_id: string`

  The unique identifier of the code interpreter tool call item.

- `output_index: integer`

  The index of the output item in the response for which the code interpreter call is completed.

- `sequence_number: integer`

  The sequence number of this event, used to order streaming events.

- `type: "response.code_interpreter_call.completed"`

  The type of the event. Always `response.code_interpreter_call.completed`.

  - `"response.code_interpreter_call.completed"`

### Example

```json
{
  "type": "response.code_interpreter_call.completed",
  "output_index": 5,
  "item_id": "ci_12345",
  "sequence_number": 1
}
```

<a id="response.code_interpreter_call_code.delta"></a>
