import { serve } from "@hono/node-server";
import { createApp } from "./app.ts";

const port = Number(process.env.PORT ?? 8787);
const app = createApp({
	anthropicApiKey: process.env.ANTHROPIC_API_KEY || undefined,
});

serve({ fetch: app.fetch, port }, (info) => {
	console.log(
		`inkling-exercise server listening on http://localhost:${info.port}`,
	);
});
