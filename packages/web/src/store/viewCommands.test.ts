import { INITIAL_VIEW_STATE } from "@solar-system-tutor/shared";
import { describe, expect, it } from "vitest";
import { createAppStore } from "./index.ts";
import { runViewCommands } from "./viewCommands.ts";

describe("runViewCommands", () => {
	it("runs a sequence of commands in order", () => {
		const store = createAppStore();
		runViewCommands(store, [
			{ type: "focus_body", body: "mars" },
			{ type: "set_view", mode: "sizes", sortBy: "size" },
			{ type: "highlight_bodies", bodies: ["jupiter", "earth"] },
			{ type: "show_tooltip", body: "jupiter", text: "11 Earths wide" },
		]);
		expect(store.getState().view).toEqual({
			mode: "sizes",
			sortBy: "size",
			// Cleared by the change of view that followed it.
			focus: null,
			highlighted: ["jupiter", "earth"],
			tooltip: { body: "jupiter", text: "11 Earths wide" },
		});
	});

	it("supports every command type", () => {
		const store = createAppStore();
		runViewCommands(store, [
			{ type: "set_view", mode: "distance" },
			{ type: "focus_body", body: "neptune" },
			{ type: "show_tooltip", body: "neptune", text: "Far out" },
			{ type: "hide_tooltip" },
		]);
		expect(store.getState().view).toEqual({
			...INITIAL_VIEW_STATE,
			mode: "distance",
			focus: "neptune",
		});
		runViewCommands(store, [{ type: "reset_view" }]);
		expect(store.getState().view).toEqual(INITIAL_VIEW_STATE);
	});
});
