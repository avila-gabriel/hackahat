## response.reasoning_summary_part.added

Emitted when a new reasoning summary part is added.

### Schema

Schema name: `ResponseReasoningSummaryPartAddedEvent`

- `item_id: string`

  The ID of the item this summary part is associated with.

- `output_index: integer`

  The index of the output item this summary part is associated with.

- `part: object { text, type }`

  The summary part that was added.

  - `text: string`

    The text of the summary part.

  - `type: "summary_text"`

    The type of the summary part. Always `summary_text`.

    - `"summary_text"`

- `sequence_number: integer`

  The sequence number of this event.

- `summary_index: integer`

  The index of the summary part within the reasoning summary.

- `type: "response.reasoning_summary_part.added"`

  The type of the event. Always `response.reasoning_summary_part.added`.

  - `"response.reasoning_summary_part.added"`

### Example

```json
{
  "type": "response.reasoning_summary_part.added",
  "item_id": "rs_6806bfca0b2481918a5748308061a2600d3ce51bdffd5476",
  "output_index": 0,
  "summary_index": 0,
  "part": {
    "type": "summary_text",
    "text": ""
  },
  "sequence_number": 1
}
```

<a id="response.reasoning_summary_part.done"></a>
