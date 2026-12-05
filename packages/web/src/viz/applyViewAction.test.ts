import { INITIAL_VIEW_STATE, type ViewState } from "@inkling-exercise/shared";
import { describe, expect, it } from "vitest";
import { applyViewAction, applyViewActions } from "./applyViewAction.ts";

const busy: ViewState = {
	mode: "orbit",
	sortBy: "distance",
	focus: "mars",
	highlighted: ["mars", "earth"],
	tooltip: { body: "mars", text: "The Red Planet" },
};

describe("applyViewAction", () => {
	it("clears focus, highlight and tooltip when the mode changes", () => {
		expect(applyViewAction(busy, { type: "set_view", mode: "sizes" })).toEqual({
			...INITIAL_VIEW_STATE,
			mode: "sizes",
		});
	});

	it("keeps everything else when only the sort order changes", () => {
		const sizes: ViewState = { ...busy, mode: "sizes" };
		expect(
			applyViewAction(sizes, {
				type: "set_view",
				mode: "sizes",
				sortBy: "mass",
			}),
		).toEqual({ ...sizes, sortBy: "mass" });
	});

	it("remembers the sort order when a mode change does not specify one", () => {
		const sorted = applyViewAction(INITIAL_VIEW_STATE, {
			type: "set_view",
			mode: "sizes",
			sortBy: "moons",
		});
		const back = applyViewActions(sorted, [
			{ type: "set_view", mode: "orbit" },
			{ type: "set_view", mode: "sizes" },
		]);
		expect(back.sortBy).toBe("moons");
	});

	it("focuses and unfocuses a body", () => {
		const focused = applyViewAction(INITIAL_VIEW_STATE, {
			type: "focus_body",
			body: "saturn",
		});
		expect(focused.focus).toBe("saturn");
		expect(
			applyViewAction(focused, { type: "focus_body", body: null }).focus,
		).toBeNull();
	});

	it("de-duplicates highlighted bodies and clears with an empty list", () => {
		const highlighted = applyViewAction(INITIAL_VIEW_STATE, {
			type: "highlight_bodies",
			bodies: ["earth", "jupiter", "earth"],
		});
		expect(highlighted.highlighted).toEqual(["earth", "jupiter"]);
		expect(
			applyViewAction(highlighted, { type: "highlight_bodies", bodies: [] })
				.highlighted,
		).toEqual([]);
	});

	it("shows and hides a tooltip without touching the rest", () => {
		const shown = applyViewAction(INITIAL_VIEW_STATE, {
			type: "show_tooltip",
			body: "venus",
			text: "Hottest planet",
		});
		expect(shown).toEqual({
			...INITIAL_VIEW_STATE,
			tooltip: { body: "venus", text: "Hottest planet" },
		});
		expect(applyViewAction(shown, { type: "hide_tooltip" })).toEqual(
			INITIAL_VIEW_STATE,
		);
	});

	it("resets to the initial view", () => {
		expect(applyViewAction(busy, { type: "reset_view" })).toEqual(
			INITIAL_VIEW_STATE,
		);
	});

	it("applies a sequence in order", () => {
		const result = applyViewActions(busy, [
			{ type: "set_view", mode: "sizes", sortBy: "size" },
			{ type: "highlight_bodies", bodies: ["jupiter", "earth"] },
			{ type: "show_tooltip", body: "jupiter", text: "11 Earths wide" },
		]);
		expect(result).toEqual({
			mode: "sizes",
			sortBy: "size",
			focus: null,
			highlighted: ["jupiter", "earth"],
			tooltip: { body: "jupiter", text: "11 Earths wide" },
		});
	});
});
