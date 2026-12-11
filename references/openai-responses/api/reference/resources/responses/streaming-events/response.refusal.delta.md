## response.refusal.delta

Emitted when there is a partial refusal text.

### Schema

Schema name: `ResponseRefusalDeltaEvent`

- `content_index: integer`

  The index of the content part that the refusal text is added to.

- `delta: string`

  The refusal text that is added.

- `item_id: string`

  The ID of the output item that the refusal text is added to.

- `output_index: integer`

  The index of the output item that the refusal text is added to.

- `sequence_number: integer`

  The sequence number of this event.

- `type: "response.refusal.delta"`

  The type of the event. Always `response.refusal.delta`.

  - `"response.refusal.delta"`

### Example

```json
{
  "type": "response.refusal.delta",
  "item_id": "msg_123",
  "output_index": 0,
  "content_index": 0,
  "delta": "refusal text so far",
  "sequence_number": 1
}
```

<a id="response.refusal.done"></a>
