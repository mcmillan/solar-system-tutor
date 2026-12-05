import {
	type BodyId,
	INITIAL_VIEW_STATE,
	type SortKey,
	type ViewMode,
	type ViewState,
} from "@inkling-exercise/shared";
import type { StateCreator } from "zustand";
import type { Camera } from "../utils/viz/camera.ts";
import type { Store } from "./index.ts";

export type ViewSlice = {
	view: ViewState;
	/**
	 * Set while the learner has panned or zoomed by hand. It overrides the
	 * camera the view would otherwise choose, until the view next changes.
	 */
	manualCamera: Camera | null;

	/**
	 * Switches view. A different view is a fresh scene, so focus, highlight
	 * and tooltip are cleared; changing only the sort order keeps them.
	 */
	setMode: (mode: ViewMode, sortBy?: SortKey) => void;
	/** Zooms in on a body, or back out with `null`. */
	focusOn: (body: BodyId | null) => void;
	/** Dims every body except these. An empty list removes the emphasis. */
	highlight: (bodies: readonly BodyId[]) => void;
	showTooltip: (body: BodyId, text: string) => void;
	hideTooltip: () => void;
	resetView: () => void;
	setManualCamera: (camera: Camera | null) => void;
};

export const createViewSlice: StateCreator<Store, [], [], ViewSlice> = (
	set,
) => {
	/**
	 * Updates the view and hands the camera back to it, so that whatever the
	 * change points at is in frame even if the learner had panned away.
	 */
	const changeView = (change: (view: ViewState) => ViewState) =>
		set((state) => ({ view: change(state.view), manualCamera: null }));

	return {
		view: INITIAL_VIEW_STATE,
		manualCamera: null,

		setMode: (mode, sortBy) =>
			changeView((view) =>
				mode === view.mode
					? { ...view, sortBy: sortBy ?? view.sortBy }
					: { ...INITIAL_VIEW_STATE, mode, sortBy: sortBy ?? view.sortBy },
			),
		focusOn: (body) => changeView((view) => ({ ...view, focus: body })),
		highlight: (bodies) =>
			changeView((view) => ({ ...view, highlighted: [...new Set(bodies)] })),
		showTooltip: (body, text) =>
			changeView((view) => ({ ...view, tooltip: { body, text } })),
		hideTooltip: () =>
			set((state) => ({ view: { ...state.view, tooltip: null } })),
		resetView: () => changeView(() => INITIAL_VIEW_STATE),
		setManualCamera: (manualCamera) => set({ manualCamera }),
	};
};
