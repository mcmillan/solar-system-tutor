import { z } from "zod";
import { BODIES } from "./bodies.ts";
import {
	bodyIdSchema,
	sortKeySchema,
	TOOLTIP_MAX_LENGTH,
	type ViewCommand,
	type ViewState,
	viewModeSchema,
} from "./view.ts";

/**
 * The tools the tutor can call to control the visualization.
 *
 * The server sends these definitions to the model; the browser runs the
 * calls. Both sides share this file so the two cannot drift apart.
 */

const body = bodyIdSchema.describe("The Sun or a planet, in lower case.");

export const TUTOR_TOOLS = {
	set_view: {
		description:
			"Switch the diagram to one of its three views. Call this before any other tool in the same reply, because changing view clears the focus, highlight and tooltip. `orbit` is a stylised top-down view of the planets circling the Sun, good for order and motion; nothing in it is to scale. `sizes` lines the planets up side by side at their true relative sizes, with the edge of the Sun for comparison; use it for anything about size, and with `sort_by` to rank the planets. `distance` is a strip showing true relative distances from the Sun in kilometres; use it to show how far apart the planets are.",
		input: z.object({
			mode: viewModeSchema.describe("The view to show."),
			sort_by: sortKeySchema
				.optional()
				.describe(
					"Only for the `sizes` view: the order of the line-up. `distance` runs outwards from the Sun; every other key runs from the largest value to the smallest (largest, heaviest, most moons, hottest). Omit to keep the current order.",
				),
		}),
	},
	focus_body: {
		description:
			"Zoom the camera in on one body and show a card of its key figures. Use this when the learner asks about a single planet or the Sun. Other bodies will mostly be out of frame, so do not use it for comparisons; use `highlight_bodies` for those.",
		input: z.object({ body }),
	},
	highlight_bodies: {
		description:
			"Emphasise one or more bodies by dimming all the others, without moving the camera. Use this to draw attention to the bodies being compared or to a group, such as the four rocky planets.",
		input: z.object({
			bodies: z.array(bodyIdSchema).min(1).describe("The bodies to emphasise."),
		}),
	},
	show_tooltip: {
		description: `Show a short callout next to one body, replacing any existing one. Use it for a single memorable fact or figure that complements your reply rather than repeating it. Plain text, at most ${TOOLTIP_MAX_LENGTH} characters; aim for under 80.`,
		input: z.object({
			body,
			text: z
				.string()
				.trim()
				.min(1)
				.max(TOOLTIP_MAX_LENGTH)
				.describe("The callout text."),
		}),
	},
	reset_view: {
		description:
			"Return the diagram to its starting point: the orbit view with nothing focused, highlighted or labelled.",
		input: z.object({}),
	},
} as const;

export type TutorToolName = keyof typeof TUTOR_TOOLS;

export const TUTOR_TOOL_NAMES = Object.keys(TUTOR_TOOLS) as TutorToolName[];

/**
 * Turns a tool call from the model into a view command. Throws a ZodError if
 * the input does not match the tool's schema, or an Error for an unknown tool.
 */
export function toolCallToCommand(name: string, input: unknown): ViewCommand {
	switch (name) {
		case "set_view": {
			const { mode, sort_by } = TUTOR_TOOLS.set_view.input.parse(input);
			return { type: "set_view", mode, sortBy: sort_by };
		}
		case "focus_body":
			return {
				type: "focus_body",
				...TUTOR_TOOLS.focus_body.input.parse(input),
			};
		case "highlight_bodies":
			return {
				type: "highlight_bodies",
				...TUTOR_TOOLS.highlight_bodies.input.parse(input),
			};
		case "show_tooltip":
			return {
				type: "show_tooltip",
				...TUTOR_TOOLS.show_tooltip.input.parse(input),
			};
		case "reset_view":
			TUTOR_TOOLS.reset_view.input.parse(input);
			return { type: "reset_view" };
		default:
			throw new Error(`Unknown tool: ${name}`);
	}
}

/**
 * A one-line description of the diagram, sent to the model with each question
 * and after each tool call so it always knows what the learner can see.
 */
export function describeView(view: ViewState): string {
	const parts = [
		view.mode === "sizes"
			? `sizes view, ordered by ${view.sortBy}`
			: `${view.mode} view`,
	];
	if (view.focus) parts.push(`zoomed in on ${BODIES[view.focus].name}`);
	if (view.highlighted.length > 0) {
		const names = view.highlighted.map((id) => BODIES[id].name).join(", ");
		parts.push(`highlighting ${names}`);
	}
	if (view.tooltip) {
		parts.push(
			`callout on ${BODIES[view.tooltip.body].name}: "${view.tooltip.text}"`,
		);
	}
	return parts.join("; ");
}
