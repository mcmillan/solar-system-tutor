import { existsSync } from "node:fs";
import Anthropic from "@anthropic-ai/sdk";
import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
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

// When the web app has been built, serve it too, so that one process runs
// the whole thing. In development Vite serves it instead and proxies /api.
// The path is relative to this package, which is where the scripts run.
const WEB_DIST = "../web/dist";
if (existsSync(`${WEB_DIST}/index.html`)) {
	app.use("*", serveStatic({ root: WEB_DIST }));
} else {
	console.warn(
		"No built web app found: serving the API only. Run `pnpm build` first, or use `pnpm dev`.",
	);
}

serve({ fetch: app.fetch, port }, (info) => {
	console.log(
		`solar-system-tutor server listening on http://localhost:${info.port}`,
	);
});
