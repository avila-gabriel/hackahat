## response.custom_tool_call_input.done

Event indicating that input for a custom tool call is complete.

### Schema

Schema name: `ResponseCustomToolCallInputDoneEvent`

- `input: string`

  The complete input data for the custom tool call.

- `item_id: string`

  Unique identifier for the API item associated with this event.

- `output_index: integer`

  The index of the output this event applies to.

- `sequence_number: integer`

  The sequence number of this event.

- `type: "response.custom_tool_call_input.done"`

  The event type identifier.

  - `"response.custom_tool_call_input.done"`

### Example

```json
{
  "type": "response.custom_tool_call_input.done",
  "sequence_number": 1,
  "output_index": 0,
  "item_id": "ctc_1234567890abcdef",
  "input": "final complete input text"
}
```

<a id="error"></a>
