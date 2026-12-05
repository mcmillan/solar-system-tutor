import { describe, expect, it } from "vitest";
import { createApp } from "./app.ts";

describe("GET /api/health", () => {
	it("reports the tutor as unavailable without an API key", async () => {
		const res = await createApp({ anthropicApiKey: undefined }).request(
			"/api/health",
		);
		expect(res.status).toBe(200);
		expect(await res.json()).toEqual({ ok: true, tutorAvailable: false });
	});

	it("reports the tutor as available with an API key", async () => {
		const res = await createApp({ anthropicApiKey: "test-key" }).request(
			"/api/health",
		);
		expect(await res.json()).toEqual({ ok: true, tutorAvailable: true });
	});
});
