## response.reasoning_text.delta

Emitted when a delta is added to a reasoning text.

### Schema

Schema name: `ResponseReasoningTextDeltaEvent`

- `content_index: integer`

  The index of the reasoning content part this delta is associated with.

- `delta: string`

  The text delta that was added to the reasoning content.

- `item_id: string`

  The ID of the item this reasoning text delta is associated with.

- `output_index: integer`

  The index of the output item this reasoning text delta is associated with.

- `sequence_number: integer`

  The sequence number of this event.

- `type: "response.reasoning_text.delta"`

  The type of the event. Always `response.reasoning_text.delta`.

  - `"response.reasoning_text.delta"`

### Example

```json
{
  "type": "response.reasoning_text.delta",
  "item_id": "rs_123",
  "output_index": 0,
  "content_index": 0,
  "delta": "The",
  "sequence_number": 1
}
```

<a id="response.reasoning_text.done"></a>
