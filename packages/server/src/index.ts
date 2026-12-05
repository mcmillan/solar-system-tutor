import Anthropic from "@anthropic-ai/sdk";
import { serve } from "@hono/node-server";
import { createApp } from "./app.ts";

const port = Number(process.env.PORT ?? 8787);
const apiKey = process.env.ANTHROPIC_API_KEY;

if (!apiKey) {
	console.warn(
		"ANTHROPIC_API_KEY is not set: the lesson and quiz will work, but the tutor will not answer questions. See .env.example.",
	);
}

const app = createApp({
	anthropic: apiKey ? new Anthropic({ apiKey }) : null,
});

serve({ fetch: app.fetch, port }, (info) => {
	console.log(
		`inkling-exercise server listening on http://localhost:${info.port}`,
	);
});
