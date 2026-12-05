import {
	type ChatErrorResponse,
	type ChatEvent,
	chatRequestSchema,
	type HealthResponse,
} from "@solar-system-tutor/shared";
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { streamSSE } from "hono/streaming";
import { streamTutorTurn, type TutorClient } from "./tutor.ts";

export type AppConfig = {
	/** The Anthropic client, or null when no API key is configured. */
	anthropic: TutorClient | null;
};

const MAX_BODY_BYTES = 512 * 1024;

const errorBody = (
	kind: ChatErrorResponse["error"]["kind"],
	message: string,
): ChatErrorResponse => ({ error: { kind, message } });

export function createApp(config: AppConfig) {
	const app = new Hono();

	app.get("/api/health", (c) => {
		const body: HealthResponse = {
			ok: true,
			tutorAvailable: config.anthropic !== null,
		};
		return c.json(body);
	});

	/**
	 * Streams the tutor's next turn as server-sent events (see `ChatEvent`).
	 * The request carries the whole conversation; nothing is stored here.
	 */
	app.post(
		"/api/chat",
		bodyLimit({
			maxSize: MAX_BODY_BYTES,
			onError: (c) =>
				c.json(errorBody("bad_request", "The conversation is too large."), 413),
		}),
		async (c) => {
			const { anthropic } = config;
			if (!anthropic) {
				return c.json(
					errorBody(
						"unavailable",
						"The tutor is unavailable: no API key is configured on the server.",
					),
					503,
				);
			}

			const body = await c.req.json().catch(() => null);
			const request = chatRequestSchema.safeParse(body);
			if (!request.success) {
				return c.json(
					errorBody("bad_request", "The request was not a valid conversation."),
					400,
				);
			}

			return streamSSE(c, async (sse) => {
				const turn = streamTutorTurn(
					anthropic,
					request.data.messages,
					c.req.raw.signal,
				);
				for await (const event of turn) {
					await sse.writeSSE({
						event: event.type,
						data: JSON.stringify(event satisfies ChatEvent),
					});
				}
			});
		},
	);

	return app;
}
