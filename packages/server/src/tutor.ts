import Anthropic from "@anthropic-ai/sdk";
import {
	type ChatEvent,
	type ChatMessage,
	TUTOR_TOOL_DEFINITIONS,
} from "@solar-system-tutor/shared";
import { SYSTEM_PROMPT } from "./systemPrompt.ts";

/** The part of the Anthropic client the tutor uses; tests supply a fake. */
export type TutorClient = { messages: Pick<Anthropic["messages"], "stream"> };

const MODEL = "claude-sonnet-5-5";
/** Room for a short reply plus the model's reasoning, which counts towards it. */
const MAX_TOKENS = 4096;

const TOOLS: Anthropic.Tool[] = TUTOR_TOOL_DEFINITIONS.map((tool) => ({
	...tool,
	// Stream tool inputs as they are generated rather than buffering them.
	// The API then no longer validates them, so the browser does.
	eager_input_streaming: true,
}));

/**
 * Asks the model for the next assistant turn and yields it as chat events.
 * Never throws: failures are reported as a final `error` event.
 */
export async function* streamTutorTurn(
	client: TutorClient,
	messages: ChatMessage[],
	signal: AbortSignal,
): AsyncGenerator<ChatEvent> {
	try {
		const stream = client.messages.stream(
			{
				model: MODEL,
				max_tokens: MAX_TOKENS,
				// The breakpoint on the system prompt caches it and the tools,
				// which come before it in the request.
				system: [
					{
						type: "text",
						text: SYSTEM_PROMPT,
						cache_control: { type: "ephemeral" },
					},
				],
				tools: TOOLS,
				output_config: { effort: "low" },
				// Validated by the route. Assistant turns are replayed exactly as
				// the model produced them, so they are not narrowed any further.
				messages: messages as Anthropic.MessageParam[],
			},
			{ signal },
		);

		for await (const event of stream) {
			if (
				event.type === "content_block_delta" &&
				event.delta.type === "text_delta"
			) {
				yield { type: "text", text: event.delta.text };
			}
		}

		const message = await stream.finalMessage();
		// Only hand tool calls to the browser when the model finished making
		// them: a turn cut short by the token limit or a refusal can contain a
		// tool call with incomplete input.
		if (message.stop_reason === "tool_use") {
			for (const block of message.content) {
				if (block.type === "tool_use") {
					yield {
						type: "tool_use",
						id: block.id,
						name: block.name,
						input: block.input,
					};
				}
			}
		}
		yield {
			type: "done",
			stopReason: message.stop_reason,
			content: message.content,
		};
	} catch (error) {
		// The learner navigated away or cancelled: there is no one to tell.
		if (signal.aborted || error instanceof Anthropic.APIUserAbortError) return;
		console.error("Tutor request failed:", error);
		yield describeError(error);
	}
}

function describeError(error: unknown): ChatEvent & { type: "error" } {
	if (
		error instanceof Anthropic.AuthenticationError ||
		error instanceof Anthropic.PermissionDeniedError
	) {
		return {
			type: "error",
			kind: "unavailable",
			message: "The tutor is unavailable: the server's API key was rejected.",
		};
	}
	if (
		error instanceof Anthropic.RateLimitError ||
		error instanceof Anthropic.InternalServerError ||
		error instanceof Anthropic.APIConnectionError
	) {
		return {
			type: "error",
			kind: "busy",
			message: "The tutor is busy right now. Please try again in a moment.",
		};
	}
	return {
		type: "error",
		kind: "error",
		message: "Something went wrong while asking the tutor.",
	};
}
