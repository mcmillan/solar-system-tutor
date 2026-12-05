import { INITIAL_VIEW_STATE } from "@solar-system-tutor/shared";
import { beforeEach, describe, expect, it } from "vitest";
import { type AppStore, createAppStore } from "./index.ts";

let store: AppStore;
const view = () => store.getState().view;
const camera = { cx: 1, cy: 2, scale: 3 };

beforeEach(() => {
	store = createAppStore();
});

/** Puts something in every part of the view state. */
function makeBusy() {
	const { focusOn, highlight, showTooltip } = store.getState();
	focusOn("mars");
	highlight(["mars", "earth"]);
	showTooltip("mars", "The Red Planet");
}

describe("setMode", () => {
	it("clears focus, highlight and tooltip when the mode changes", () => {
		makeBusy();
		store.getState().setMode("sizes");
		expect(view()).toEqual({ ...INITIAL_VIEW_STATE, mode: "sizes" });
	});

	it("keeps everything else when only the sort order changes", () => {
		store.getState().setMode("sizes");
		makeBusy();
		const before = view();
		store.getState().setMode("sizes", "mass");
		expect(view()).toEqual({ ...before, sortBy: "mass" });
	});

	it("remembers the sort order when a mode change does not specify one", () => {
		const { setMode } = store.getState();
		setMode("sizes", "moons");
		setMode("orbit");
		setMode("sizes");
		expect(view().sortBy).toBe("moons");
	});
});

describe("focusOn", () => {
	it("focuses and unfocuses a body", () => {
		store.getState().focusOn("saturn");
		expect(view().focus).toBe("saturn");
		store.getState().focusOn(null);
		expect(view().focus).toBeNull();
	});
});

describe("highlight", () => {
	it("de-duplicates bodies and clears with an empty list", () => {
		store.getState().highlight(["earth", "jupiter", "earth"]);
		expect(view().highlighted).toEqual(["earth", "jupiter"]);
		store.getState().highlight([]);
		expect(view().highlighted).toEqual([]);
	});
});

describe("showTooltip and hideTooltip", () => {
	it("change only the tooltip", () => {
		store.getState().showTooltip("venus", "Hottest planet");
		expect(view()).toEqual({
			...INITIAL_VIEW_STATE,
			tooltip: { body: "venus", text: "Hottest planet" },
		});
		store.getState().hideTooltip();
		expect(view()).toEqual(INITIAL_VIEW_STATE);
	});
});

describe("resetView", () => {
	it("returns to the initial view", () => {
		store.getState().setMode("distance");
		makeBusy();
		store.getState().resetView();
		expect(view()).toBe(INITIAL_VIEW_STATE);
	});
});

describe("manual camera", () => {
	it.each([
		["setMode", () => store.getState().setMode("sizes")],
		["focusOn", () => store.getState().focusOn("earth")],
		["highlight", () => store.getState().highlight(["earth"])],
		["showTooltip", () => store.getState().showTooltip("earth", "Home")],
		["resetView", () => store.getState().resetView()],
	])("is handed back to the view by %s", (_name, act) => {
		store.getState().setManualCamera(camera);
		act();
		expect(store.getState().manualCamera).toBeNull();
	});

	it("is kept when a tooltip is hidden", () => {
		store.getState().showTooltip("earth", "Home");
		store.getState().setManualCamera(camera);
		store.getState().hideTooltip();
		expect(store.getState().manualCamera).toEqual(camera);
	});
});
