import {
	INITIAL_VIEW_STATE,
	type ViewAction,
	type ViewState,
} from "@inkling-exercise/shared";
import type { StateCreator } from "zustand";
import { applyViewActions } from "../utils/viz/applyViewAction.ts";
import type { Camera } from "../utils/viz/camera.ts";
import type { Store } from "./index.ts";

export type ViewSlice = {
	view: ViewState;
	/**
	 * Set while the learner has panned or zoomed by hand. It overrides the
	 * camera the view would otherwise choose, until the view next changes.
	 */
	manualCamera: Camera | null;
	/** Applies one or more view actions and hands the camera back to the view. */
	dispatchView: (actions: ViewAction | readonly ViewAction[]) => void;
	setManualCamera: (camera: Camera | null) => void;
};

export const createViewSlice: StateCreator<Store, [], [], ViewSlice> = (
	set,
) => ({
	view: INITIAL_VIEW_STATE,
	manualCamera: null,
	dispatchView: (actions) =>
		set((state) => ({
			view: applyViewActions(
				state.view,
				Array.isArray(actions) ? actions : [actions as ViewAction],
			),
			manualCamera: null,
		})),
	setManualCamera: (manualCamera) => set({ manualCamera }),
});
