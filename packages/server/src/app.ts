import type { HealthResponse } from "@inkling-exercise/shared";
import { Hono } from "hono";

export type AppConfig = {
	anthropicApiKey: string | undefined;
};

export function createApp(config: AppConfig) {
	const app = new Hono();

	app.get("/api/health", (c) => {
		const body: HealthResponse = {
			ok: true,
			tutorAvailable: Boolean(config.anthropicApiKey),
		};
		return c.json(body);
	});

	return app;
}
