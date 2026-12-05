import { useEffect, useRef, useState } from "react";
import { store } from "../store/index.ts";
import type { Size } from "../utils/viz/camera.ts";
import {
	type Scene,
	sceneSettled,
	stepScene,
	targetScene,
} from "../utils/viz/scene.ts";

/** Assumed frame time for the first frame after the loop wakes up. */
const FIRST_FRAME_SECONDS = 1 / 60;

/**
 * Drives the on-screen scene towards the one the store's view state asks for,
 * and returns it once per animation frame.
 *
 * The frame loop reads the store directly (a "transient" subscription) rather
 * than through React, so a change of view or a pointer move during a drag
 * costs one render, on the next frame, instead of one per store update. The
 * loop is never restarted by a change of input: it sleeps once the scene has
 * settled and is woken by the store subscription.
 *
 * Planets travel round their orbits only while nothing is pointing at them:
 * focusing a body or showing a tooltip stops the clock so the target stays
 * put.
 */
export function useScene(size: Size, animate: boolean): Scene {
	const [scene, setScene] = useState(() => {
		const { view, manualCamera } = store.getState();
		return targetScene(view, 0, size, manualCamera);
	});

	const inputs = useRef({ size, animate });
	const wake = useRef(() => {});

	useEffect(() => {
		let frame = 0;
		let lastTime: number | null = null;
		let clock = 0;
		let displayed: Scene | null = null;

		const tick = (now: number) => {
			const { view, manualCamera } = store.getState();
			const { size, animate } = inputs.current;

			// Cap the step so a background tab does not cause a jump on return,
			// and never step backwards if timestamps arrive out of order.
			const elapsed =
				lastTime === null ? FIRST_FRAME_SECONDS : (now - lastTime) / 1000;
			const dt = Math.min(Math.max(elapsed, 0), 0.05);
			lastTime = now;

			const orbiting =
				animate &&
				view.mode === "orbit" &&
				view.focus === null &&
				view.tooltip === null;
			if (orbiting) clock += dt;

			const target = targetScene(view, clock, size, manualCamera);
			let next = target;
			if (displayed && animate) {
				next = stepScene(displayed, target, dt);
				// A camera moved by hand must track the pointer exactly: easing
				// it would make the scene lag behind the drag.
				if (manualCamera) next = { ...next, camera: manualCamera };
			}
			const settled = !orbiting && sceneSettled(next, target);

			displayed = settled ? target : next;
			setScene(displayed);
			if (settled) {
				frame = 0;
				lastTime = null;
			} else {
				frame = requestAnimationFrame(tick);
			}
		};

		wake.current = () => {
			if (frame === 0) frame = requestAnimationFrame(tick);
		};
		wake.current();

		const unsubscribe = store.subscribe((state, previous) => {
			if (
				state.view !== previous.view ||
				state.manualCamera !== previous.manualCamera
			) {
				wake.current();
			}
		});

		return () => {
			unsubscribe();
			cancelAnimationFrame(frame);
			wake.current = () => {};
		};
	}, []);

	useEffect(() => {
		inputs.current = { size, animate };
		wake.current();
	}, [size, animate]);

	return scene;
}
