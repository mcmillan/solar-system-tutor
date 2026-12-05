import type { ViewState } from "@inkling-exercise/shared";
import { useEffect, useRef, useState } from "react";
import type { Camera, Size } from "./camera.ts";
import { type Scene, sceneSettled, stepScene, targetScene } from "./scene.ts";

/**
 * Drives the on-screen scene towards the one the view state asks for.
 *
 * Planets travel round their orbits only while nothing is pointing at them:
 * focusing a body or showing a tooltip stops the clock so the target stays
 * put. The frame loop stops by itself once the scene has settled.
 */
export function useScene(
	view: ViewState,
	manualCamera: Camera | null,
	size: Size,
	animate: boolean,
): Scene {
	const clock = useRef(0);
	const displayed = useRef<Scene | null>(null);
	const [scene, setScene] = useState(() =>
		targetScene(view, 0, size, manualCamera),
	);

	const orbiting =
		animate &&
		view.mode === "orbit" &&
		view.focus === null &&
		view.tooltip === null;

	useEffect(() => {
		let frame = 0;
		let last = performance.now();

		const tick = (now: number) => {
			// Cap the step so a background tab does not cause a jump on return.
			const dt = Math.min((now - last) / 1000, 0.05);
			last = now;
			if (orbiting) clock.current += dt;

			const target = targetScene(view, clock.current, size, manualCamera);
			const previous = displayed.current;
			const next =
				previous && animate ? stepScene(previous, target, dt) : target;
			const settled = !orbiting && sceneSettled(next, target);

			displayed.current = settled ? target : next;
			setScene(displayed.current);
			if (!settled) frame = requestAnimationFrame(tick);
		};

		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	}, [view, manualCamera, size, animate, orbiting]);

	return scene;
}
