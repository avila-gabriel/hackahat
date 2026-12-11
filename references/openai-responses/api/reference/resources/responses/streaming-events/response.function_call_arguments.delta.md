## response.function_call_arguments.delta

Emitted when there is a partial function-call arguments delta.

### Schema

Schema name: `ResponseFunctionCallArgumentsDeltaEvent`

- `delta: string`

  The function-call arguments delta that is added.

- `item_id: string`

  The ID of the output item that the function-call arguments delta is added to.

- `output_index: integer`

  The index of the output item that the function-call arguments delta is added to.

- `sequence_number: integer`

  The sequence number of this event.

- `type: "response.function_call_arguments.delta"`

  The type of the event. Always `response.function_call_arguments.delta`.

  - `"response.function_call_arguments.delta"`

### Example

```json
{
  "type": "response.function_call_arguments.delta",
  "item_id": "item-abc",
  "output_index": 0,
  "delta": "{ \"arg\":",
  "sequence_number": 1
}
```

<a id="response.function_call_arguments.done"></a>
