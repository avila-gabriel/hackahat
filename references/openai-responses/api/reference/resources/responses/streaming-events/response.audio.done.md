## response.audio.done

Emitted when the audio response is complete.

### Schema

Schema name: `ResponseAudioDoneEvent`

- `sequence_number: integer`

  The sequence number of the delta.

- `type: "response.audio.done"`

  The type of the event. Always `response.audio.done`.

  - `"response.audio.done"`

### Example

```json
{
  "type": "response.audio.done",
  "response_id": "resp-123",
  "sequence_number": 1
}
```

<a id="response.audio.transcript.delta"></a>
