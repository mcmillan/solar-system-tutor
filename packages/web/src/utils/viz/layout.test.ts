import { BODIES, PLANET_IDS } from "@solar-system-tutor/shared";
import { describe, expect, it } from "vitest";
import {
	computeLayout,
	DISTANCE_SCALE,
	ORBIT_RADIUS,
	orbitAngle,
	sortPlanets,
	stylisedRadius,
} from "./layout.ts";

describe("sortPlanets", () => {
	it("orders outwards from the Sun by distance", () => {
		expect(sortPlanets("distance")).toEqual([...PLANET_IDS]);
	});

	it("orders largest first by size", () => {
		expect(sortPlanets("size")).toEqual([
			"jupiter",
			"saturn",
			"uranus",
			"neptune",
			"earth",
			"venus",
			"mars",
			"mercury",
		]);
	});

	it("puts Neptune ahead of Uranus by mass, unlike by size", () => {
		const order = sortPlanets("mass");
		expect(order.indexOf("neptune")).toBeLessThan(order.indexOf("uranus"));
	});

	it("orders hottest first by temperature, with Venus ahead of Mercury", () => {
		expect(sortPlanets("temperature").slice(0, 3)).toEqual([
			"venus",
			"mercury",
			"earth",
		]);
	});

	it("orders most moons first and breaks ties by distance", () => {
		const order = sortPlanets("moons");
		expect(order[0]).toBe("saturn");
		expect(order.slice(-2)).toEqual(["mercury", "venus"]);
	});
});

describe("orbit layout", () => {
	it("puts the Sun at the centre and each planet on its orbit", () => {
		const { bodies } = computeLayout("orbit", "distance", 12.3);
		expect(bodies.sun).toMatchObject({ x: 0, y: 0 });
		for (const id of PLANET_IDS) {
			const { x, y } = bodies[id];
			expect(Math.hypot(x, y)).toBeCloseTo(ORBIT_RADIUS[id]);
		}
	});

	it("moves inner planets faster than outer ones", () => {
		const moved = (id: (typeof PLANET_IDS)[number]) =>
			orbitAngle(id, 10) - orbitAngle(id, 0);
		for (let i = 1; i < PLANET_IDS.length; i++) {
			const inner = PLANET_IDS[i - 1];
			const outer = PLANET_IDS[i];
			if (!inner || !outer) throw new Error("unreachable");
			expect(moved(inner)).toBeGreaterThan(moved(outer));
		}
	});

	it("keeps stylised radii in true size order and clear of neighbouring orbits", () => {
		const bySize = sortPlanets("size");
		const radii = bySize.map(stylisedRadius);
		expect(radii).toEqual([...radii].sort((a, b) => b - a));
		for (let i = 1; i < PLANET_IDS.length; i++) {
			const inner = PLANET_IDS[i - 1];
			const outer = PLANET_IDS[i];
			if (!inner || !outer) throw new Error("unreachable");
			const gap = ORBIT_RADIUS[outer] - ORBIT_RADIUS[inner];
			expect(gap).toBeGreaterThan(
				stylisedRadius(inner) + stylisedRadius(outer),
			);
		}
	});
});

describe("sizes layout", () => {
	it("draws radii in true proportion", () => {
		const { bodies } = computeLayout("sizes", "distance", 0);
		const ratio = bodies.jupiter.rWorld / bodies.earth.rWorld;
		expect(ratio).toBeCloseTo(BODIES.jupiter.radiusKm / BODIES.earth.radiusKm);
		expect(bodies.sun.rWorld / bodies.earth.rWorld).toBeCloseTo(109.2, 1);
	});

	it.each(["distance", "size", "mass", "moons", "temperature"] as const)(
		"lines the planets up left to right without overlap when sorted by %s",
		(sortBy) => {
			const { bodies } = computeLayout("sizes", sortBy, 0);
			const order = sortPlanets(sortBy);
			let previousRight = bodies.sun.x + bodies.sun.rWorld;
			for (const id of order) {
				const { x, rWorld } = bodies[id];
				expect(x - rWorld).toBeGreaterThan(previousRight);
				previousRight = x + rWorld;
			}
		},
	);

	it("frames every planet but only the edge of the Sun", () => {
		const { bodies, bounds } = computeLayout("sizes", "size", 0);
		for (const id of PLANET_IDS) {
			const { x, rWorld } = bodies[id];
			expect(x - rWorld).toBeGreaterThanOrEqual(bounds.x);
			expect(x + rWorld).toBeLessThanOrEqual(bounds.x + bounds.width);
		}
		expect(bodies.sun.x).toBeLessThan(bounds.x);
		expect(bodies.sun.x + bodies.sun.rWorld).toBeGreaterThan(bounds.x);
	});
});

describe("distance layout", () => {
	it("spaces bodies in proportion to their true distance from the Sun", () => {
		const { bodies } = computeLayout("distance", "distance", 0);
		expect(bodies.sun.x).toBe(0);
		expect(bodies.earth.x).toBeCloseTo(149.6 * DISTANCE_SCALE);
		expect(bodies.neptune.x / bodies.earth.x).toBeCloseTo(4515 / 149.6);
	});

	it("uses fixed-size dots, since true sizes would be invisible", () => {
		const { bodies } = computeLayout("distance", "distance", 0);
		for (const id of PLANET_IDS) {
			expect(bodies[id].rWorld).toBe(0);
			expect(bodies[id].rPx).toBeGreaterThan(0);
		}
	});
});
