import type {
	ChatErrorResponse,
	ChatEvent,
	ChatMessage,
} from "@solar-system-tutor/shared";
import { parseSse } from "../utils/sse.ts";

/** Asks the server for the tutor's next turn, given the conversation so far. */
export type StreamChat = (messages: ChatMessage[]) => AsyncGenerator<ChatEvent>;

/**
 * Calls `/api/chat` and yields its events. Never throws: a failed request
 * or a broken connection is reported as an `error` event.
 */
export const streamChat: StreamChat = async function* (messages) {
	try {
		const response = await fetch("/api/chat", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ messages }),
		});

		if (!response.ok || !response.body) {
			const body = (await response
				.json()
				.catch(() => null)) as ChatErrorResponse | null;
			yield {
				type: "error",
				kind: body?.error.kind ?? "error",
				message:
					body?.error.message ?? "Something went wrong while asking the tutor.",
			};
			return;
		}

		for await (const message of parseSse(response.body)) {
			yield JSON.parse(message.data) as ChatEvent;
		}
	} catch {
		yield {
			type: "error",
			kind: "busy",
			message:
				"Could not reach the tutor. Check your connection and try again.",
		};
	}
};
