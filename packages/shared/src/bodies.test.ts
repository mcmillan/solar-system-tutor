import { describe, expect, it } from "vitest";
import { BODIES, BODY_IDS, PLANETS } from "./bodies.ts";

describe("body data", () => {
	it("keys every body by its own id", () => {
		for (const id of BODY_IDS) expect(BODIES[id].id).toBe(id);
	});

	it("lists the planets in order of distance from the Sun", () => {
		const distances = PLANETS.map((p) => p.distanceMillionKm);
		expect(distances).toEqual([...distances].sort((a, b) => a - b));
		expect(PLANETS).toHaveLength(8);
	});

	it("gives every body at least two facts", () => {
		for (const id of BODY_IDS) {
			expect(BODIES[id].facts.length).toBeGreaterThanOrEqual(2);
		}
	});
});
