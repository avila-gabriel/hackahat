## response.output_text.done

Emitted when text content is finalized.

### Schema

Schema name: `ResponseTextDoneEvent`

- `content_index: integer`

  The index of the content part that the text content is finalized.

- `item_id: string`

  The ID of the output item that the text content is finalized.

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

  The index of the output item that the text content is finalized.

- `sequence_number: integer`

  The sequence number for this event.

- `text: string`

  The text content that is finalized.

- `type: "response.output_text.done"`

  The type of the event. Always `response.output_text.done`.

  - `"response.output_text.done"`

### Example

```json
{
  "type": "response.output_text.done",
  "item_id": "msg_123",
  "output_index": 0,
  "content_index": 0,
  "text": "In a shimmering forest under a sky full of stars, a lonely unicorn named Lila discovered a hidden pond that glowed with moonlight. Every night, she would leave sparkling, magical flowers by the water's edge, hoping to share her beauty with others. One enchanting evening, she woke to find a group of friendly animals gathered around, eager to be friends and share in her magic.",
  "sequence_number": 1,
  "logprobs": []
}
```

<a id="response.refusal.delta"></a>
