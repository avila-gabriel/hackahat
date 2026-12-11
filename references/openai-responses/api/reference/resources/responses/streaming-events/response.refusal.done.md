## response.refusal.done

Emitted when refusal text is finalized.

### Schema

Schema name: `ResponseRefusalDoneEvent`

- `content_index: integer`

  The index of the content part that the refusal text is finalized.

- `item_id: string`

  The ID of the output item that the refusal text is finalized.

- `output_index: integer`

  The index of the output item that the refusal text is finalized.

- `refusal: string`

  The refusal text that is finalized.

- `sequence_number: integer`

  The sequence number of this event.

- `type: "response.refusal.done"`

  The type of the event. Always `response.refusal.done`.

  - `"response.refusal.done"`

### Example

```json
{
  "type": "response.refusal.done",
  "item_id": "item-abc",
  "output_index": 1,
  "content_index": 2,
  "refusal": "final refusal text",
  "sequence_number": 1
}
```

<a id="response.function_call_arguments.delta"></a>
