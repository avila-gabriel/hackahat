## response.output_text.delta

Emitted when there is an additional text delta.

### Schema

Schema name: `ResponseTextDeltaEvent`

- `content_index: integer`

  The index of the content part that the text delta was added to.

- `delta: string`

  The text delta that was added.

- `item_id: string`

  The ID of the output item that the text delta was added to.

- `logprobs: array of object { token, logprob, top_logprobs }`

  The log probabilities of the tokens in the delta.

  - `token: string`

    A possible text token.

  - `logprob: number`

    The log probability of this token.

  - `top_logprobs: optional array of object { token, logprob }`

    The log probabilities of up to 20 of the most likely tokens.

    - `token: optional string`

      A possible text token.

    - `logprob: optional number`

      The log probability of this token.

- `output_index: integer`

  The index of the output item that the text delta was added to.

- `sequence_number: integer`

  The sequence number for this event.

- `type: "response.output_text.delta"`

  The type of the event. Always `response.output_text.delta`.

  - `"response.output_text.delta"`

### Example

```json
{
  "type": "response.output_text.delta",
  "item_id": "msg_123",
  "output_index": 0,
  "content_index": 0,
  "delta": "In",
  "sequence_number": 1,
  "logprobs": []
}
```

<a id="response.output_text.done"></a>
