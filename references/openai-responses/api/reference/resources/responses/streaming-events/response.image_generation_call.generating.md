## response.image_generation_call.generating

Emitted when an image generation tool call is actively generating an image (intermediate state).

### Schema

Schema name: `ResponseImageGenCallGeneratingEvent`

- `item_id: string`

  The unique identifier of the image generation item being processed.

- `output_index: integer`

  The index of the output item in the response's output array.

- `sequence_number: integer`

  The sequence number of the image generation item being processed.

- `type: "response.image_generation_call.generating"`

  The type of the event. Always 'response.image_generation_call.generating'.

  - `"response.image_generation_call.generating"`

### Example

```json
{
  "type": "response.image_generation_call.generating",
  "output_index": 0,
  "item_id": "item-123",
  "sequence_number": 0
}
```

<a id="response.image_generation_call.in_progress"></a>
