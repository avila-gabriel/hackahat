## response.content_part.added

Emitted when a new content part is added.

### Schema

Schema name: `ResponseContentPartAddedEvent`

- `content_index: integer`

  The index of the content part that was added.

- `item_id: string`

  The ID of the output item that the content part was added to.

- `output_index: integer`

  The index of the output item that the content part was added to.

- `part: ResponseOutputText or ResponseOutputRefusal or ReasoningText { text, type }`

  The content part that was added.

  - `ResponseOutputText object { annotations, logprobs, text, type }`

    A text output from the model.

    - `annotations: array of FileCitation { file_id, filename, index, type }  or URLCitation { end_index, start_index, title, 2 more }  or ContainerFileCitation { container_id, end_index, file_id, 3 more }  or FilePath { file_id, index, type }`

      The annotations of the text output.

      - `FileCitation object { file_id, filename, index, type }`

        A citation to a file.

        - `file_id: string`

          The ID of the file.

        - `filename: string`

          The filename of the file cited.

        - `index: integer`

          The index in the output text at which to insert the file citation.

        - `type: "file_citation" (default: "file_citation")`

          The type of the file citation. Always `file_citation`.

          - `"file_citation"`

      - `URLCitation object { end_index, start_index, title, 2 more }`

        A citation for a web resource used to generate a model response.

        - `end_index: integer`

          The index of the last character of the URL citation in the message.

        - `start_index: integer`

          The index of the first character of the URL citation in the message.

        - `title: string`

          The title of the web resource.

        - `type: "url_citation" (default: "url_citation")`

          The type of the URL citation. Always `url_citation`.

          - `"url_citation"`

        - `url: string`

          The URL of the web resource.

          `format: uri`

      - `ContainerFileCitation object { container_id, end_index, file_id, 3 more }`

        A citation for a container file used to generate a model response.

        - `container_id: string`

          The ID of the container file.

        - `end_index: integer`

          The index of the last character of the container file citation in the message.

        - `file_id: string`

          The ID of the file.

        - `filename: string`

          The filename of the container file cited.

        - `start_index: integer`

          The index of the first character of the container file citation in the message.

        - `type: "container_file_citation" (default: "container_file_citation")`

          The type of the container file citation. Always `container_file_citation`.

          - `"container_file_citation"`

      - `FilePath object { file_id, index, type }`

        A path to a file.

        - `file_id: string`

          The ID of the file.

        - `index: integer`

          The index of the file in the list of files.

        - `type: "file_path"`

          The type of the file path. Always `file_path`.

          - `"file_path"`

    - `logprobs: array of object { token, bytes, logprob, top_logprobs }`

      - `token: string`

      - `bytes: array of number`

      - `logprob: number`

      - `top_logprobs: array of object { token, bytes, logprob }`

        - `token: string`

        - `bytes: array of number`

        - `logprob: number`

    - `text: string`

      The text output from the model.

    - `type: "output_text" (default: "output_text")`

      The type of the output text. Always `output_text`.

      - `"output_text"`

  - `ResponseOutputRefusal object { refusal, type }`

    A refusal from the model.

    - `refusal: string`

      The refusal explanation from the model.

    - `type: "refusal" (default: "refusal")`

      The type of the refusal. Always `refusal`.

      - `"refusal"`

  - `ReasoningText object { text, type }`

    Reasoning text from the model.

    - `text: string`

      The reasoning text from the model.

    - `type: "reasoning_text" (default: "reasoning_text")`

      The type of the reasoning text. Always `reasoning_text`.

      - `"reasoning_text"`

- `sequence_number: integer`

  The sequence number of this event.

- `type: "response.content_part.added"`

  The type of the event. Always `response.content_part.added`.

  - `"response.content_part.added"`

### Example

```json
{
  "type": "response.content_part.added",
  "item_id": "msg_123",
  "output_index": 0,
  "content_index": 0,
  "part": {
    "type": "output_text",
    "text": "",
    "annotations": [],
    "logprobs": []
  },
  "sequence_number": 1
}
```

<a id="response.content_part.done"></a>
