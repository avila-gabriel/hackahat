# Responses streaming events

> For the complete documentation index, see [llms.txt](/llms.txt). Markdown versions of documentation pages are available by appending `.md` to the page URL.

When you [create a Response](https://developers.openai.com/api/reference/resources/responses/methods/create) with
`stream` set to `true`, the server will emit server-sent events to the
client as the Response is generated. This section contains the events that
are emitted by the server.

When processing a `compaction_trigger`, `response.compaction.compacting`
reports newly sampled summary output at most once every 30 seconds. It
carries no summary content and does not modify the compaction output item.
The existing `response.output_item.added` and `response.output_item.done`
events mark that item's lifecycle; `response.output_item.done` carries its
final encrypted content. A short compaction may finish without emitting a
progress event.

[Learn more about streaming responses](https://developers.openai.com/api/docs/guides/streaming-responses).

<a id="response.created"></a>

## Events

One file per event in `streaming-events/`.

- [response.created](streaming-events/response.created.md)
- [response.in_progress](streaming-events/response.in_progress.md)
- [response.completed](streaming-events/response.completed.md)
- [response.failed](streaming-events/response.failed.md)
- [response.incomplete](streaming-events/response.incomplete.md)
- [response.output_item.added](streaming-events/response.output_item.added.md)
- [response.output_item.done](streaming-events/response.output_item.done.md)
- [response.content_part.added](streaming-events/response.content_part.added.md)
- [response.content_part.done](streaming-events/response.content_part.done.md)
- [response.output_text.delta](streaming-events/response.output_text.delta.md)
- [response.output_text.done](streaming-events/response.output_text.done.md)
- [response.refusal.delta](streaming-events/response.refusal.delta.md)
- [response.refusal.done](streaming-events/response.refusal.done.md)
- [response.function_call_arguments.delta](streaming-events/response.function_call_arguments.delta.md)
- [response.function_call_arguments.done](streaming-events/response.function_call_arguments.done.md)
- [response.file_search_call.in_progress](streaming-events/response.file_search_call.in_progress.md)
- [response.file_search_call.searching](streaming-events/response.file_search_call.searching.md)
- [response.file_search_call.completed](streaming-events/response.file_search_call.completed.md)
- [response.web_search_call.in_progress](streaming-events/response.web_search_call.in_progress.md)
- [response.web_search_call.searching](streaming-events/response.web_search_call.searching.md)
- [response.web_search_call.completed](streaming-events/response.web_search_call.completed.md)
- [response.reasoning_summary_part.added](streaming-events/response.reasoning_summary_part.added.md)
- [response.reasoning_summary_part.done](streaming-events/response.reasoning_summary_part.done.md)
- [response.reasoning_summary_text.delta](streaming-events/response.reasoning_summary_text.delta.md)
- [response.reasoning_summary_text.done](streaming-events/response.reasoning_summary_text.done.md)
- [response.reasoning_text.delta](streaming-events/response.reasoning_text.delta.md)
- [response.reasoning_text.done](streaming-events/response.reasoning_text.done.md)
- [response.image_generation_call.completed](streaming-events/response.image_generation_call.completed.md)
- [response.image_generation_call.generating](streaming-events/response.image_generation_call.generating.md)
- [response.image_generation_call.in_progress](streaming-events/response.image_generation_call.in_progress.md)
- [response.image_generation_call.partial_image](streaming-events/response.image_generation_call.partial_image.md)
- [response.mcp_call_arguments.delta](streaming-events/response.mcp_call_arguments.delta.md)
- [response.mcp_call_arguments.done](streaming-events/response.mcp_call_arguments.done.md)
- [response.mcp_call.completed](streaming-events/response.mcp_call.completed.md)
- [response.mcp_call.failed](streaming-events/response.mcp_call.failed.md)
- [response.mcp_call.in_progress](streaming-events/response.mcp_call.in_progress.md)
- [response.mcp_list_tools.completed](streaming-events/response.mcp_list_tools.completed.md)
- [response.mcp_list_tools.failed](streaming-events/response.mcp_list_tools.failed.md)
- [response.mcp_list_tools.in_progress](streaming-events/response.mcp_list_tools.in_progress.md)
- [response.code_interpreter_call.in_progress](streaming-events/response.code_interpreter_call.in_progress.md)
- [response.code_interpreter_call.interpreting](streaming-events/response.code_interpreter_call.interpreting.md)
- [response.code_interpreter_call.completed](streaming-events/response.code_interpreter_call.completed.md)
- [response.code_interpreter_call_code.delta](streaming-events/response.code_interpreter_call_code.delta.md)
- [response.code_interpreter_call_code.done](streaming-events/response.code_interpreter_call_code.done.md)
- [response.output_text.annotation.added](streaming-events/response.output_text.annotation.added.md)
- [response.queued](streaming-events/response.queued.md)
- [response.custom_tool_call_input.delta](streaming-events/response.custom_tool_call_input.delta.md)
- [response.custom_tool_call_input.done](streaming-events/response.custom_tool_call_input.done.md)
- [error](streaming-events/error.md)
- [response.audio.delta](streaming-events/response.audio.delta.md)
- [response.audio.done](streaming-events/response.audio.done.md)
- [response.audio.transcript.delta](streaming-events/response.audio.transcript.delta.md)
- [response.audio.transcript.done](streaming-events/response.audio.transcript.done.md)
- [response.compaction.compacting](streaming-events/response.compaction.compacting.md)
- [response.shell_call_command.added](streaming-events/response.shell_call_command.added.md)
- [response.shell_call_command.delta](streaming-events/response.shell_call_command.delta.md)
- [response.shell_call_command.done](streaming-events/response.shell_call_command.done.md)
- [response.shell_call_output_content.delta](streaming-events/response.shell_call_output_content.delta.md)
- [response.shell_call_output_content.done](streaming-events/response.shell_call_output_content.done.md)
