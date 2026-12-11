## response.output_text.annotation.added

Emitted when an annotation is added to output text content.

### Schema

Schema name: `ResponseOutputTextAnnotationAddedEvent`

- `annotation: FileCitation { file_id, filename, index, type }  or URLCitation { end_index, start_index, title, 2 more }  or ContainerFileCitation { container_id, end_index, file_id, 3 more }  or FilePath { file_id, index, type }  or null`

  The annotation object being added. (See annotation schema for details.)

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

- `annotation_index: integer`

  The index of the annotation within the content part.

- `content_index: integer`

  The index of the content part within the output item.

- `item_id: string`

  The unique identifier of the item to which the annotation is being added.

- `output_index: integer`

  The index of the output item in the response's output array.

- `sequence_number: integer`

  The sequence number of this event.

- `type: "response.output_text.annotation.added"`

  The type of the event. Always 'response.output_text.annotation.added'.

  - `"response.output_text.annotation.added"`

### Example

```json
{
  "type": "response.output_text.annotation.added",
  "item_id": "item-abc",
  "output_index": 0,
  "content_index": 0,
  "annotation_index": 0,
  "annotation": {
    "type": "file_citation",
    "file_id": "file-abc",
    "index": 0,
    "filename": "example.txt"
  },
  "sequence_number": 1
}
```

<a id="response.queued"></a>
