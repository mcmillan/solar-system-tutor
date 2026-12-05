import Anthropic from "@anthropic-ai/sdk";
import { createApp } from "../src/app.ts";

/**
 * The API as a Netlify Function, for the hosted site. It wraps the same Hono
 * app that `src/index.ts` serves locally, and streams responses the same way.
 *
 * ANTHROPIC_API_KEY is set in the Netlify project's environment variables.
 * Without it the site still works, and the tutor reports itself unavailable.
 */
const apiKey = process.env.ANTHROPIC_API_KEY;
const app = createApp({
	anthropic: apiKey ? new Anthropic({ apiKey }) : null,
});

export default (request: Request) => app.fetch(request);

export const config = { path: "/api/*" };
