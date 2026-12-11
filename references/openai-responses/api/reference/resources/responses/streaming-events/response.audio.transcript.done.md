## response.audio.transcript.done

Emitted when the full audio transcript is completed.

### Schema

Schema name: `ResponseAudioTranscriptDoneEvent`

- `sequence_number: integer`

  The sequence number of this event.

- `type: "response.audio.transcript.done"`

  The type of the event. Always `response.audio.transcript.done`.

  - `"response.audio.transcript.done"`

### Example

```json
{
  "type": "response.audio.transcript.done",
  "response_id": "resp_123",
  "sequence_number": 1
}
```

<a id="response.compaction.compacting"></a>
