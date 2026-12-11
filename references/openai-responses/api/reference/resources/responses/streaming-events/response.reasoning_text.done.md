## response.reasoning_text.done

Emitted when a reasoning text is completed.

### Schema

Schema name: `ResponseReasoningTextDoneEvent`

- `content_index: integer`

  The index of the reasoning content part.

- `item_id: string`

  The ID of the item this reasoning text is associated with.

- `output_index: integer`

  The index of the output item this reasoning text is associated with.

- `sequence_number: integer`

  The sequence number of this event.

- `text: string`

  The full text of the completed reasoning content.

- `type: "response.reasoning_text.done"`

  The type of the event. Always `response.reasoning_text.done`.

  - `"response.reasoning_text.done"`

### Example

```json
{
  "type": "response.reasoning_text.done",
  "item_id": "rs_123",
  "output_index": 0,
  "content_index": 0,
  "text": "The user is asking...",
  "sequence_number": 4
}
```

<a id="response.image_generation_call.completed"></a>
