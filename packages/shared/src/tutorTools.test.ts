import { describe, expect, it } from "vitest";
import {
	describeView,
	TUTOR_TOOL_NAMES,
	toolCallToCommand,
} from "./tutorTools.ts";
import { INITIAL_VIEW_STATE, viewCommandSchema } from "./view.ts";

describe("toolCallToCommand", () => {
	it("maps each tool to a valid view command", () => {
		const calls: Record<(typeof TUTOR_TOOL_NAMES)[number], unknown> = {
			set_view: { mode: "sizes", sort_by: "mass" },
			focus_body: { body: "saturn" },
			highlight_bodies: { bodies: ["earth", "mars"] },
			show_tooltip: { body: "venus", text: "Hottest planet" },
			reset_view: {},
		};
		for (const name of TUTOR_TOOL_NAMES) {
			const command = toolCallToCommand(name, calls[name]);
			expect(command.type).toBe(name);
			expect(() => viewCommandSchema.parse(command)).not.toThrow();
		}
	});

	it("renames sort_by and allows it to be omitted", () => {
		expect(
			toolCallToCommand("set_view", { mode: "sizes", sort_by: "moons" }),
		).toEqual({ type: "set_view", mode: "sizes", sortBy: "moons" });
		expect(toolCallToCommand("set_view", { mode: "orbit" })).toEqual({
			type: "set_view",
			mode: "orbit",
			sortBy: undefined,
		});
	});

	it.each([
		["an unknown body", "focus_body", { body: "pluto" }],
		["a missing field", "show_tooltip", { body: "mars" }],
		["an empty highlight", "highlight_bodies", { bodies: [] }],
		["an unknown view", "set_view", { mode: "galaxy" }],
		[
			"an over-long tooltip",
			"show_tooltip",
			{ body: "mars", text: "x".repeat(161) },
		],
		["a truncated input", "set_view", {}],
	])("rejects %s", (_label, name, input) => {
		expect(() => toolCallToCommand(name, input)).toThrow();
	});

	it("rejects an unknown tool", () => {
		expect(() => toolCallToCommand("launch_rocket", {})).toThrow(
			"Unknown tool: launch_rocket",
		);
	});
});

describe("describeView", () => {
	it("describes the starting view", () => {
		expect(describeView(INITIAL_VIEW_STATE)).toBe("orbit view");
	});

	it("includes sort order, focus, highlight and callout", () => {
		expect(
			describeView({
				mode: "sizes",
				sortBy: "temperature",
				focus: "venus",
				highlighted: ["venus", "mercury"],
				tooltip: { body: "venus", text: "464 °C" },
			}),
		).toBe(
			'sizes view, ordered by temperature; zoomed in on Venus; highlighting Venus, Mercury; callout on Venus: "464 °C"',
		);
	});
});
