## response.image_generation_call.partial_image

Emitted when a partial image is available during image generation streaming.

### Schema

Schema name: `ResponseImageGenCallPartialImageEvent`

- `item_id: string`

  The unique identifier of the image generation item being processed.

- `output_index: integer`

  The index of the output item in the response's output array.

- `partial_image_b64: string`

  Base64-encoded partial image data, suitable for rendering as an image.

- `partial_image_index: integer`

  0-based index for the partial image (backend is 1-based, but this is 0-based for the user).

- `sequence_number: integer`

  The sequence number of the image generation item being processed.

- `type: "response.image_generation_call.partial_image"`

  The type of the event. Always 'response.image_generation_call.partial_image'.

  - `"response.image_generation_call.partial_image"`

- `background: optional string`

  The background setting that was used.

- `output_format: optional string`

  The output format that was used.

- `quality: optional string`

  The image quality that was used.

- `size: optional string`

  The image size that was used.

### Example

```json
{
  "type": "response.image_generation_call.partial_image",
  "output_index": 0,
  "item_id": "item-123",
  "sequence_number": 0,
  "partial_image_index": 0,
  "partial_image_b64": "..."
}
```

<a id="response.mcp_call_arguments.delta"></a>
