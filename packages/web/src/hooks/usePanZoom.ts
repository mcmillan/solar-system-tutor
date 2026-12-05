import { type PointerEvent, type RefObject, useEffect, useRef } from "react";
import { store } from "../store/index.ts";
import {
	type Camera,
	panCamera,
	type Size,
	zoomCamera,
} from "../utils/viz/camera.ts";

/** How far the pointer must travel before a press counts as a drag. */
const DRAG_THRESHOLD_PX = 4;
const WHEEL_ZOOM_RATE = 0.0015;

/**
 * Drag-to-pan and scroll-to-zoom for the scene. Gestures write a manual
 * camera to the store, which the frame loop picks up on the next frame.
 *
 * @param displayedCamera the camera currently on screen, which a gesture
 *   starts from if the learner has not already moved the camera by hand.
 */
export function usePanZoom(
	svgRef: RefObject<SVGSVGElement | null>,
	size: Size,
	displayedCamera: Camera,
) {
	const displayed = useRef(displayedCamera);
	displayed.current = displayedCamera;
	const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
	const dragged = useRef(false);

	const baseCamera = () => store.getState().manualCamera ?? displayed.current;

	const onPointerDown = (event: PointerEvent<SVGSVGElement>) => {
		if (event.button !== 0) return;
		drag.current = { x: event.clientX, y: event.clientY, moved: false };
		dragged.current = false;
	};

	const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
		const state = drag.current;
		if (!state) return;
		const dx = event.clientX - state.x;
		const dy = event.clientY - state.y;
		if (!state.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
		if (!state.moved) {
			state.moved = true;
			dragged.current = true;
			// Keep receiving moves even if the pointer leaves the scene.
			event.currentTarget.setPointerCapture(event.pointerId);
		}
		state.x = event.clientX;
		state.y = event.clientY;
		store.getState().setManualCamera(panCamera(baseCamera(), dx, dy));
	};

	const onPointerUp = () => {
		drag.current = null;
	};

	useEffect(() => {
		const svg = svgRef.current;
		if (!svg) return;
		// Registered by hand because React's wheel listeners are passive, and
		// zooming must stop the page from scrolling.
		const onWheel = (event: WheelEvent) => {
			event.preventDefault();
			const box = svg.getBoundingClientRect();
			const { manualCamera, setManualCamera } = store.getState();
			setManualCamera(
				zoomCamera(
					manualCamera ?? displayed.current,
					size,
					Math.exp(-event.deltaY * WHEEL_ZOOM_RATE),
					event.clientX - box.left,
					event.clientY - box.top,
				),
			);
		};
		svg.addEventListener("wheel", onWheel, { passive: false });
		return () => svg.removeEventListener("wheel", onWheel);
	}, [svgRef, size]);

	return {
		handlers: {
			onPointerDown,
			onPointerMove,
			onPointerUp,
			onPointerCancel: onPointerUp,
		},
		/**
		 * True if the press that just ended was a drag, in which case the click
		 * that follows it should be ignored.
		 */
		wasDrag: () => dragged.current,
	};
}
