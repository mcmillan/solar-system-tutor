import { z } from "zod";
import { TUTOR_TOOLS, type TutorToolName } from "./tutorTools.ts";

/**
 * The wire format between the browser and the server's `/api/chat` proxy.
 *
 * The browser owns the conversation and sends all of it with each request,
 * so the server keeps no state. Assistant turns are passed back exactly as
 * the model produced them: they can contain reasoning blocks that the API
 * requires to be replayed unchanged.
 */

/** The most messages a request may carry. The browser restarts well before it. */
export const MAX_CHAT_MESSAGES = 80;
export const MAX_QUESTION_LENGTH = 500;

/** A content block in the Messages API's format, treated here as opaque. */
const contentBlockSchema = z.looseObject({ type: z.string() });
export type ContentBlock = { type: string };

const chatMessageSchema = z.object({
	role: z.enum(["user", "assistant"]),
	content: z.union([
		z.string().min(1).max(4000),
		z.array(contentBlockSchema).min(1).max(40),
	]),
});
export type ChatMessage = {
	role: "user" | "assistant";
	content: string | ContentBlock[];
};

export const chatRequestSchema = z.object({
	messages: z
		.array(chatMessageSchema)
		.min(1)
		.max(MAX_CHAT_MESSAGES)
		.refine((messages) => messages[0]?.role === "user", {
			message: "The conversation must start with a user message.",
		})
		.refine((messages) => messages.at(-1)?.role === "user", {
			message: "The conversation must end with a user message.",
		}),
});
export type ChatRequest = { messages: ChatMessage[] };

export type ChatErrorKind =
	/** The tutor cannot be reached at all, e.g. no API key is configured. */
	| "unavailable"
	/** A temporary condition such as a rate limit: worth trying again. */
	| "busy"
	| "bad_request"
	| "error";

/** Body of a non-streaming error response from `/api/chat`. */
export type ChatErrorResponse = {
	error: { kind: ChatErrorKind; message: string };
};

/** Events streamed from `/api/chat`, in the order they are sent. */
export type ChatEvent =
	/** A fragment of the tutor's reply. */
	| { type: "text"; text: string }
	/** A tool call for the browser to run. Sent after all the text. */
	| { type: "tool_use"; id: string; name: string; input: unknown }
	/**
	 * The turn is complete. `content` is the assistant turn to append to the
	 * conversation as is. A `stopReason` of `tool_use` means the browser should
	 * run the tool calls and send their results back for the reply to continue.
	 */
	| { type: "done"; stopReason: string | null; content: ContentBlock[] }
	| { type: "error"; kind: ChatErrorKind; message: string };

/** The tutor's tools in the shape the Messages API expects. */
export const TUTOR_TOOL_DEFINITIONS = (
	Object.keys(TUTOR_TOOLS) as TutorToolName[]
).map((name) => ({
	name,
	description: TUTOR_TOOLS[name].description,
	input_schema: z.toJSONSchema(TUTOR_TOOLS[name].input, {
		target: "draft-2020-12",
	}) as { type: "object"; [key: string]: unknown },
}));

/**
 * A learner's question as sent to the model, prefixed with what the app
 * knows about where they are. The system prompt explains the block.
 */
export function formatUserTurn(
	question: string,
	state: {
		stepNumber: number;
		stepCount: number;
		stepTitle: string;
		diagram: string;
	},
): string {
	return [
		"<app_state>",
		`Lesson step: ${state.stepNumber} of ${state.stepCount}, "${state.stepTitle}"`,
		`Diagram: ${state.diagram}`,
		"</app_state>",
		"",
		question,
	].join("\n");
}
