## response.function_call_arguments.done

Emitted when function-call arguments are finalized.

### Schema

Schema name: `ResponseFunctionCallArgumentsDoneEvent`

- `arguments: string`

  The function-call arguments.

- `item_id: string`

  The ID of the item.

- `output_index: integer`

  The index of the output item.

- `sequence_number: integer`

  The sequence number of this event.

- `type: "response.function_call_arguments.done"`

  - `"response.function_call_arguments.done"`

### Example

```json
{
  "type": "response.function_call_arguments.done",
  "item_id": "item-abc",
  "output_index": 1,
  "arguments": "{ \"arg\": 123 }",
  "sequence_number": 1
}
```

<a id="response.file_search_call.in_progress"></a>
