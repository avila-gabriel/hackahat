## response.audio.transcript.delta

Emitted when there is a partial transcript of audio.

### Schema

Schema name: `ResponseAudioTranscriptDeltaEvent`

- `delta: string`

  The partial transcript of the audio response.

- `sequence_number: integer`

  The sequence number of this event.

- `type: "response.audio.transcript.delta"`

  The type of the event. Always `response.audio.transcript.delta`.

  - `"response.audio.transcript.delta"`

### Example

```json
{
  "type": "response.audio.transcript.delta",
  "response_id": "resp_123",
  "delta": " ... partial transcript ... ",
  "sequence_number": 1
}
```

<a id="response.audio.transcript.done"></a>
