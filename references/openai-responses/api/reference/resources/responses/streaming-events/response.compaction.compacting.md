## response.compaction.compacting

Emitted when new summary content is sampled for a compaction trigger. Contains no summary content.

### Schema

Schema name: `ResponseCompactionCompactingStreamingEvent`

- `item_id: string`

  The ID of the compaction output item.

- `output_index: integer`

  The index of the compaction output item.

- `sequence_number: integer`

  The sequence number of the event that was emitted.

- `type: "response.compaction.compacting" (default: "response.compaction.compacting")`

  The type of the event, always `response.compaction.compacting`.

  - `"response.compaction.compacting"`

### Example

```json
{
  "type": "response.compaction.compacting",
  "sequence_number": 0,
  "output_index": 0,
  "item_id": "item_id"
}
```

<a id="response.shell_call_command.added"></a>
