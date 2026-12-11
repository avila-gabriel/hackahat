## response.reasoning_summary_text.delta

Emitted when a delta is added to a reasoning summary text.

### Schema

Schema name: `ResponseReasoningSummaryTextDeltaEvent`

- `delta: string`

  The text delta that was added to the summary.

- `item_id: string`

  The ID of the item this summary text delta is associated with.

- `output_index: integer`

  The index of the output item this summary text delta is associated with.

- `sequence_number: integer`

  The sequence number of this event.

- `summary_index: integer`

  The index of the summary part within the reasoning summary.

- `type: "response.reasoning_summary_text.delta"`

  The type of the event. Always `response.reasoning_summary_text.delta`.

  - `"response.reasoning_summary_text.delta"`

### Example

```json
{
  "type": "response.reasoning_summary_text.delta",
  "item_id": "rs_6806bfca0b2481918a5748308061a2600d3ce51bdffd5476",
  "output_index": 0,
  "summary_index": 0,
  "delta": "**Responding to a greeting**\n\nThe user just said, \"Hello!\" So, it seems I need to engage. I'll greet them back and offer help since they're looking to chat. I could say something like, \"Hello! How can I assist you today?\" That feels friendly and open. They didn't ask a specific question, so this approach will work well for starting a conversation. Let's see where it goes from there!",
  "sequence_number": 1
}
```

<a id="response.reasoning_summary_text.done"></a>
