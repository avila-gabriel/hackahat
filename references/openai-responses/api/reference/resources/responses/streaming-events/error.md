## error

Emitted when an error occurs.

### Schema

Schema name: `ResponseErrorEvent`

- `code: string or null`

  The error code.

- `message: string`

  The error message.

- `param: string or null`

  The error parameter.

- `sequence_number: integer`

  The sequence number of this event.

- `type: "error"`

  The type of the event. Always `error`.

  - `"error"`

### Example

```json
{
  "type": "error",
  "code": "ERR_SOMETHING",
  "message": "Something went wrong",
  "param": null,
  "sequence_number": 1
}
```

<a id="response.audio.delta"></a>
