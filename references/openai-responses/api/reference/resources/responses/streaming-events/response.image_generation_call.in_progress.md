## response.image_generation_call.in_progress

Emitted when an image generation tool call is in progress.

### Schema

Schema name: `ResponseImageGenCallInProgressEvent`

- `item_id: string`

  The unique identifier of the image generation item being processed.

- `output_index: integer`

  The index of the output item in the response's output array.

- `sequence_number: integer`

  The sequence number of the image generation item being processed.

- `type: "response.image_generation_call.in_progress"`

  The type of the event. Always 'response.image_generation_call.in_progress'.

  - `"response.image_generation_call.in_progress"`

### Example

```json
{
  "type": "response.image_generation_call.in_progress",
  "output_index": 0,
  "item_id": "item-123",
  "sequence_number": 0
}
```

<a id="response.image_generation_call.partial_image"></a>
