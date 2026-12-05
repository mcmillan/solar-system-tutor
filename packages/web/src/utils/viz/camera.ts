import type { ViewState } from "@solar-system-tutor/shared";
import {
	DISTANCE_SCALE,
	type Layout,
	type Placement,
	type Rect,
} from "./layout.ts";

/** Maps world units to screen pixels: `scale` is pixels per world unit. */
export type Camera = { cx: number; cy: number; scale: number };
export type Size = { width: number; height: number };

export const MIN_SCALE = 0.02;
export const MAX_SCALE = 80;

/** Space kept clear at the edges for the toolbar, caption and labels. */
const PADDING = { x: 40, y: 84 };

/** Width of the stretch shown when focusing a body in the distance view. */
const FOCUS_CONTEXT_MILLION_KM = 600;

export function clampScale(scale: number): number {
	return Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));
}

/** The camera that frames `bounds` as large as possible inside the viewport. */
export function fitCamera(bounds: Rect, size: Size): Camera {
	const availableWidth = Math.max(size.width - 2 * PADDING.x, 1);
	const availableHeight = Math.max(size.height - 2 * PADDING.y, 1);
	return {
		cx: bounds.x + bounds.width / 2,
		cy: bounds.y + bounds.height / 2,
		scale: clampScale(
			Math.min(availableWidth / bounds.width, availableHeight / bounds.height),
		),
	};
}

/** The camera that centres on one body and zooms in on it. */
export function focusCamera(placement: Placement, size: Size): Camera {
	const shortSide = Math.min(size.width, size.height);
	const scale =
		placement.rWorld > 0
			? // Make the disc fill about a quarter of the short side.
				(0.125 * shortSide) / placement.rWorld
			: // A fixed dot has no size to zoom to: show the 600 million km around it instead.
				size.width / (FOCUS_CONTEXT_MILLION_KM * DISTANCE_SCALE);
	return { cx: placement.x, cy: placement.y, scale: clampScale(scale) };
}

/** Where the camera should be for a view, before any manual pan or zoom. */
export function targetCamera(
	layout: Layout,
	view: Pick<ViewState, "focus">,
	size: Size,
): Camera {
	return view.focus
		? focusCamera(layout.bodies[view.focus], size)
		: fitCamera(layout.bounds, size);
}

export function toScreen(
	camera: Camera,
	size: Size,
	x: number,
	y: number,
): { x: number; y: number } {
	return {
		x: (x - camera.cx) * camera.scale + size.width / 2,
		y: (y - camera.cy) * camera.scale + size.height / 2,
	};
}

/** The camera after dragging the scene by a number of screen pixels. */
export function panCamera(camera: Camera, dx: number, dy: number): Camera {
	return {
		...camera,
		cx: camera.cx - dx / camera.scale,
		cy: camera.cy - dy / camera.scale,
	};
}

/**
 * The camera after zooming by `factor` while keeping the world point under
 * the screen position (px, py) fixed in place.
 */
export function zoomCamera(
	camera: Camera,
	size: Size,
	factor: number,
	px: number,
	py: number,
): Camera {
	const scale = clampScale(camera.scale * factor);
	const offsetX = px - size.width / 2;
	const offsetY = py - size.height / 2;
	return {
		cx: camera.cx + offsetX / camera.scale - offsetX / scale,
		cy: camera.cy + offsetY / camera.scale - offsetY / scale,
		scale,
	};
}
