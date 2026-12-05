import type { ViewState } from "@inkling-exercise/shared";
import { useEffect, useRef, useState } from "react";
import type { Camera, Size } from "../utils/viz/camera.ts";
import {
	type Scene,
	sceneSettled,
	stepScene,
	targetScene,
} from "../utils/viz/scene.ts";

/** Assumed frame time for the first frame after the loop wakes up. */
const FIRST_FRAME_SECONDS = 1 / 60;

/**
 * Drives the on-screen scene towards the one the view state asks for.
 *
 * Planets travel round their orbits only while nothing is pointing at them:
 * focusing a body or showing a tooltip stops the clock so the target stays
 * put. The frame loop sleeps once the scene has settled and wakes when an
 * input changes.
 *
 * The loop reads its inputs from a ref rather than closing over them, so a
 * change of input never restarts it. Restarting would reset the frame timer,
 * and during a drag, where inputs change several times per frame, that made
 * each step tiny or even negative.
 */
export function useScene(
	view: ViewState,
	manualCamera: Camera | null,
	size: Size,
	animate: boolean,
): Scene {
	const [scene, setScene] = useState(() =>
		targetScene(view, 0, size, manualCamera),
	);

	const inputs = useRef({ view, manualCamera, size, animate });
	const loop = useRef({
		frame: 0,
		lastTime: null as number | null,
		clock: 0,
		displayed: null as Scene | null,
	});

	useEffect(() => {
		inputs.current = { view, manualCamera, size, animate };
		const state = loop.current;

		const tick = (now: number) => {
			const { view, manualCamera, size, animate } = inputs.current;
			// Cap the step so a background tab does not cause a jump on return,
			// and never step backwards if timestamps arrive out of order.
			const elapsed =
				state.lastTime === null
					? FIRST_FRAME_SECONDS
					: (now - state.lastTime) / 1000;
			const dt = Math.min(Math.max(elapsed, 0), 0.05);
			state.lastTime = now;

			const orbiting =
				animate &&
				view.mode === "orbit" &&
				view.focus === null &&
				view.tooltip === null;
			if (orbiting) state.clock += dt;

			const target = targetScene(view, state.clock, size, manualCamera);
			let next = target;
			if (state.displayed && animate) {
				next = stepScene(state.displayed, target, dt);
				// A camera moved by hand must track the pointer exactly: easing
				// it would make the scene lag behind the drag.
				if (manualCamera) next = { ...next, camera: manualCamera };
			}
			const settled = !orbiting && sceneSettled(next, target);

			state.displayed = settled ? target : next;
			setScene(state.displayed);
			if (settled) {
				state.frame = 0;
				state.lastTime = null;
			} else {
				state.frame = requestAnimationFrame(tick);
			}
		};

		if (state.frame === 0) state.frame = requestAnimationFrame(tick);
	}, [view, manualCamera, size, animate]);

	useEffect(() => {
		const state = loop.current;
		return () => {
			cancelAnimationFrame(state.frame);
			state.frame = 0;
			state.lastTime = null;
		};
	}, []);

	return scene;
}
