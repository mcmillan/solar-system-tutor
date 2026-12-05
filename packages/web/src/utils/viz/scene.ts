import {
	BODY_IDS,
	type BodyId,
	type ViewState,
} from "@solar-system-tutor/shared";
import { type Camera, type Size, targetCamera, toScreen } from "./camera.ts";
import { computeLayout, mapBodies, type Placement } from "./layout.ts";

/**
 * What is actually on screen at one instant. The displayed scene chases the
 * target scene a little each frame, which animates every change (a new view,
 * a new sort order, a camera move) through one mechanism.
 */
export type Scene = {
	bodies: Record<BodyId, Placement>;
	camera: Camera;
};

/** A body as drawn: its centre and radius in screen pixels. */
export type ScreenBody = { id: BodyId; x: number; y: number; r: number };

export function projectBodies(scene: Scene, size: Size): ScreenBody[] {
	return BODY_IDS.map((id) => {
		const placement = scene.bodies[id];
		const { x, y } = toScreen(scene.camera, size, placement.x, placement.y);
		return {
			id,
			x,
			y,
			r: placement.rWorld * scene.camera.scale + placement.rPx,
		};
	});
}

/** Time constant of the chase, in seconds: smaller is snappier. */
const TAU = 0.16;

export function targetScene(
	view: ViewState,
	t: number,
	size: Size,
	manualCamera: Camera | null,
): Scene {
	const layout = computeLayout(view.mode, view.sortBy, t);
	return {
		bodies: layout.bodies,
		camera: manualCamera ?? targetCamera(layout, view, size),
	};
}

/** Moves `current` towards `target` by the amount due after `dt` seconds. */
export function stepScene(current: Scene, target: Scene, dt: number): Scene {
	const k = 1 - Math.exp(-dt / TAU);
	const mix = (a: number, b: number) => a + (b - a) * k;
	return {
		bodies: mapBodies((id) => {
			const from = current.bodies[id];
			const to = target.bodies[id];
			return {
				x: mix(from.x, to.x),
				y: mix(from.y, to.y),
				rWorld: mix(from.rWorld, to.rWorld),
				rPx: mix(from.rPx, to.rPx),
			};
		}),
		camera: {
			cx: mix(current.camera.cx, target.camera.cx),
			cy: mix(current.camera.cy, target.camera.cy),
			// Zoom is perceived multiplicatively, so interpolate its logarithm.
			scale: Math.exp(
				mix(Math.log(current.camera.scale), Math.log(target.camera.scale)),
			),
		},
	};
}

/** True once `current` is within a fraction of a pixel of `target`. */
export function sceneSettled(current: Scene, target: Scene): boolean {
	const scale = target.camera.scale;
	const close = (a: number, b: number) => Math.abs(a - b) * scale < 0.25;
	if (Math.abs(Math.log(current.camera.scale / scale)) > 0.002) return false;
	if (!close(current.camera.cx, target.camera.cx)) return false;
	if (!close(current.camera.cy, target.camera.cy)) return false;
	for (const id of Object.keys(target.bodies) as BodyId[]) {
		const from = current.bodies[id];
		const to = target.bodies[id];
		if (!close(from.x, to.x) || !close(from.y, to.y)) return false;
		if (!close(from.rWorld, to.rWorld)) return false;
		if (Math.abs(from.rPx - to.rPx) > 0.25) return false;
	}
	return true;
}
