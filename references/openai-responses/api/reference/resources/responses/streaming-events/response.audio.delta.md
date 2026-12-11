## response.audio.delta

Emitted when there is a partial audio response.

### Schema

Schema name: `ResponseAudioDeltaEvent`

- `delta: string`

  A chunk of Base64 encoded response audio bytes.

- `sequence_number: integer`

  A sequence number for this chunk of the stream response.

- `type: "response.audio.delta"`

  The type of the event. Always `response.audio.delta`.

  - `"response.audio.delta"`

### Example

```json
{
  "type": "response.audio.delta",
  "response_id": "resp_123",
  "delta": "base64encoded...",
  "sequence_number": 1
}
```

<a id="response.audio.done"></a>
