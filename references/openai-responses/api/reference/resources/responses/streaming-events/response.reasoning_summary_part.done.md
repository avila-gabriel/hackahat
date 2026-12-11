## response.reasoning_summary_part.done

Emitted when a reasoning summary part is completed.

### Schema

Schema name: `ResponseReasoningSummaryPartDoneEvent`

- `item_id: string`

  The ID of the item this summary part is associated with.

- `output_index: integer`

  The index of the output item this summary part is associated with.

- `part: object { text, type }`

  The completed summary part.

  - `text: string`

    The text of the summary part.

  - `type: "summary_text"`

    The type of the summary part. Always `summary_text`.

    - `"summary_text"`

- `sequence_number: integer`

  The sequence number of this event.

- `summary_index: integer`

  The index of the summary part within the reasoning summary.

- `type: "response.reasoning_summary_part.done"`

  The type of the event. Always `response.reasoning_summary_part.done`.

  - `"response.reasoning_summary_part.done"`

- `status: optional "incomplete"`

  The completion status of the summary part. Omitted when the part completed
  normally and set to `incomplete` when generation was interrupted.

  - `"incomplete"`

### Example

```json
{
  "type": "response.reasoning_summary_part.done",
  "item_id": "rs_6806bfca0b2481918a5748308061a2600d3ce51bdffd5476",
  "output_index": 0,
  "summary_index": 0,
  "part": {
    "type": "summary_text",
    "text": "**Responding to a greeting**\n\nThe user just said, \"Hello!\" So, it seems I need to engage. I'll greet them back and offer help since they're looking to chat. I could say something like, \"Hello! How can I assist you today?\" That feels friendly and open. They didn't ask a specific question, so this approach will work well for starting a conversation. Let's see where it goes from there!"
  },
  "sequence_number": 1
}
```

<a id="response.reasoning_summary_text.delta"></a>
