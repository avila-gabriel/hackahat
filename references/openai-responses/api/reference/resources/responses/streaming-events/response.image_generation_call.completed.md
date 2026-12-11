## response.image_generation_call.completed

Emitted when an image generation tool call has completed and the final image is available.

### Schema

Schema name: `ResponseImageGenCallCompletedEvent`

- `item_id: string`

  The unique identifier of the image generation item being processed.

- `output_index: integer`

  The index of the output item in the response's output array.

- `sequence_number: integer`

  The sequence number of this event.

- `type: "response.image_generation_call.completed"`

  The type of the event. Always 'response.image_generation_call.completed'.

  - `"response.image_generation_call.completed"`

### Example

```json
{
  "type": "response.image_generation_call.completed",
  "output_index": 0,
  "item_id": "item-123",
  "sequence_number": 1
}
```

<a id="response.image_generation_call.generating"></a>
