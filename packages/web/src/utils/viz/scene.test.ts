import { INITIAL_VIEW_STATE, type ViewState } from "@solar-system-tutor/shared";
import { describe, expect, it } from "vitest";
import { sceneSettled, stepScene, targetScene } from "./scene.ts";

const size = { width: 900, height: 700 };
const orbit = targetScene(INITIAL_VIEW_STATE, 0, size, null);
const sizesView: ViewState = { ...INITIAL_VIEW_STATE, mode: "sizes" };
const sizes = targetScene(sizesView, 0, size, null);

describe("targetScene", () => {
	it("uses the manual camera when there is one", () => {
		const manual = { cx: 5, cy: 6, scale: 7 };
		expect(targetScene(INITIAL_VIEW_STATE, 0, size, manual).camera).toEqual(
			manual,
		);
	});
});

describe("stepScene", () => {
	it("moves part of the way towards the target", () => {
		const next = stepScene(orbit, sizes, 0.05);
		const from = orbit.bodies.jupiter.x;
		const to = sizes.bodies.jupiter.x;
		expect(Math.abs(next.bodies.jupiter.x - to)).toBeLessThan(
			Math.abs(from - to),
		);
		expect(next.bodies.jupiter.x).not.toBeCloseTo(to);
	});

	it("does not move when no time has passed", () => {
		expect(stepScene(orbit, sizes, 0)).toEqual(orbit);
	});

	it("settles on the target after enough frames", () => {
		let scene = orbit;
		let frames = 0;
		while (!sceneSettled(scene, sizes)) {
			scene = stepScene(scene, sizes, 1 / 60);
			frames++;
			if (frames > 600) throw new Error("did not settle within 10 seconds");
		}
		expect(frames).toBeGreaterThan(10);
		expect(scene.bodies.earth.x).toBeCloseTo(sizes.bodies.earth.x, 0);
	});
});

describe("sceneSettled", () => {
	it("is true for identical scenes and false for different views", () => {
		expect(sceneSettled(orbit, orbit)).toBe(true);
		expect(sceneSettled(orbit, sizes)).toBe(false);
	});
});
