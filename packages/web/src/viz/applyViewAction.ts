import {
	type BodyId,
	INITIAL_VIEW_STATE,
	type ViewAction,
	type ViewState,
} from "@inkling-exercise/shared";

/**
 * The single place where the visualization's state changes. Lesson steps,
 * manual controls and the tutor's tool calls all go through here.
 */
export function applyViewAction(
	state: ViewState,
	action: ViewAction,
): ViewState {
	switch (action.type) {
		case "set_view": {
			const sortBy = action.sortBy ?? state.sortBy;
			if (action.mode === state.mode) return { ...state, sortBy };
			// A different view is a fresh scene: positions change, so anything
			// pointing at a body would be left pointing at the wrong place.
			return {
				mode: action.mode,
				sortBy,
				focus: null,
				highlighted: [],
				tooltip: null,
			};
		}
		case "focus_body":
			return { ...state, focus: action.body };
		case "highlight_bodies":
			return { ...state, highlighted: unique(action.bodies) };
		case "show_tooltip":
			return { ...state, tooltip: { body: action.body, text: action.text } };
		case "hide_tooltip":
			return { ...state, tooltip: null };
		case "reset_view":
			return INITIAL_VIEW_STATE;
	}
}

export function applyViewActions(
	state: ViewState,
	actions: readonly ViewAction[],
): ViewState {
	return actions.reduce(applyViewAction, state);
}

function unique(bodies: readonly BodyId[]): BodyId[] {
	return [...new Set(bodies)];
}
