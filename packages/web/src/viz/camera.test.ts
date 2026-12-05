import { describe, expect, it } from "vitest";
import {
	fitCamera,
	focusCamera,
	MAX_SCALE,
	panCamera,
	targetCamera,
	toScreen,
	zoomCamera,
} from "./camera.ts";
import { computeLayout } from "./layout.ts";

const size = { width: 900, height: 700 };

describe("fitCamera", () => {
	it("keeps the whole of the bounds inside the viewport", () => {
		const bounds = { x: -470, y: -470, width: 940, height: 940 };
		const camera = fitCamera(bounds, size);
		const topLeft = toScreen(camera, size, bounds.x, bounds.y);
		const bottomRight = toScreen(camera, size, 470, 470);
		expect(topLeft.x).toBeGreaterThanOrEqual(0);
		expect(topLeft.y).toBeGreaterThanOrEqual(0);
		expect(bottomRight.x).toBeLessThanOrEqual(size.width);
		expect(bottomRight.y).toBeLessThanOrEqual(size.height);
	});

	it("centres the bounds", () => {
		const camera = fitCamera({ x: 100, y: 50, width: 200, height: 100 }, size);
		expect(toScreen(camera, size, 200, 100)).toEqual({ x: 450, y: 350 });
	});
});

describe("focusCamera", () => {
	it("centres on the body and gives it the same on-screen size whatever its true size", () => {
		const { bodies } = computeLayout("sizes", "distance", 0);
		for (const id of ["mercury", "jupiter", "sun"] as const) {
			const camera = focusCamera(bodies[id], size);
			expect(toScreen(camera, size, bodies[id].x, bodies[id].y)).toEqual({
				x: 450,
				y: 350,
			});
			expect(bodies[id].rWorld * camera.scale).toBeCloseTo(87.5);
		}
	});

	it("shows a few AU of context around a fixed-size dot", () => {
		const { bodies } = computeLayout("distance", "distance", 0);
		const camera = focusCamera(bodies.earth, size);
		const sun = toScreen(camera, size, bodies.sun.x, 0);
		const mars = toScreen(camera, size, bodies.mars.x, 0);
		expect(sun.x).toBeGreaterThan(0);
		expect(mars.x).toBeLessThan(size.width);
	});
});

describe("targetCamera", () => {
	it("fits the layout unless a body is focused", () => {
		const layout = computeLayout("orbit", "distance", 0);
		expect(targetCamera(layout, { focus: null }, size)).toEqual(
			fitCamera(layout.bounds, size),
		);
		expect(targetCamera(layout, { focus: "mars" }, size)).toEqual(
			focusCamera(layout.bodies.mars, size),
		);
	});
});

describe("manual pan and zoom", () => {
	const camera = { cx: 10, cy: 20, scale: 2 };

	it("moves the scene with the pointer when panning", () => {
		const before = toScreen(camera, size, 50, 50);
		const after = toScreen(panCamera(camera, 30, -12), size, 50, 50);
		expect(after.x - before.x).toBeCloseTo(30);
		expect(after.y - before.y).toBeCloseTo(-12);
	});

	it("keeps the point under the pointer still when zooming", () => {
		const pointer = { x: 600, y: 200 };
		const zoomed = zoomCamera(camera, size, 1.5, pointer.x, pointer.y);
		// Find the world point under the pointer before zooming.
		const worldX = (pointer.x - size.width / 2) / camera.scale + camera.cx;
		const worldY = (pointer.y - size.height / 2) / camera.scale + camera.cy;
		const after = toScreen(zoomed, size, worldX, worldY);
		expect(zoomed.scale).toBe(3);
		expect(after.x).toBeCloseTo(pointer.x);
		expect(after.y).toBeCloseTo(pointer.y);
	});

	it("does not zoom past the limits", () => {
		expect(zoomCamera(camera, size, 1e6, 0, 0).scale).toBe(MAX_SCALE);
	});
});
