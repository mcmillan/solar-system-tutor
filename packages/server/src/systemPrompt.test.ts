import { BODIES, BODY_IDS } from "@solar-system-tutor/shared";
import { describe, expect, it } from "vitest";
import { SYSTEM_PROMPT } from "./systemPrompt.ts";

describe("system prompt", () => {
	it("includes reference data for every body", () => {
		for (const id of BODY_IDS) {
			expect(SYSTEM_PROMPT).toContain(`## ${BODIES[id].name}`);
		}
		expect(SYSTEM_PROMPT).toContain("4.5 billion km from the Sun");
	});

	it("never gives a distance in astronomical units", () => {
		// The one mention is the instruction not to use them.
		expect(SYSTEM_PROMPT.match(/astronomical units/g)).toHaveLength(1);
		expect(SYSTEM_PROMPT).not.toMatch(/\bAU\b/);
	});

	it("contains nothing that varies between requests, so that it can be cached", () => {
		expect(SYSTEM_PROMPT).not.toMatch(/\d{4}-\d{2}-\d{2}/);
		expect(SYSTEM_PROMPT).not.toContain("app_state>\n");
	});
});
