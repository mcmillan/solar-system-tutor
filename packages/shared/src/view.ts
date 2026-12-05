import { z } from "zod";
import { BODY_IDS, type BodyId } from "./bodies.ts";

/**
 * The state of the solar system visualization, and the commands that change
 * it when the change arrives as data: from a scripted lesson step or from one
 * of the tutor's tool calls. (Code in the app calls the store's actions
 * directly instead.)
 */

export const VIEW_MODES = ["orbit", "sizes", "distance"] as const;
export type ViewMode = (typeof VIEW_MODES)[number];

/** Orderings for the size line-up. */
export const SORT_KEYS = [
	"distance",
	"size",
	"mass",
	"moons",
	"temperature",
] as const;
export type SortKey = (typeof SORT_KEYS)[number];

export const TOOLTIP_MAX_LENGTH = 160;

export type ViewState = {
	mode: ViewMode;
	/** Order of the planets in the `sizes` line-up. */
	sortBy: SortKey;
	/** Body the camera is zoomed in on, if any. */
	focus: BodyId | null;
	/** Bodies to emphasise; all others are dimmed. Empty means no emphasis. */
	highlighted: BodyId[];
	tooltip: { body: BodyId; text: string } | null;
};

export const INITIAL_VIEW_STATE: ViewState = {
	mode: "orbit",
	sortBy: "distance",
	focus: null,
	highlighted: [],
	tooltip: null,
};

export const bodyIdSchema = z.enum(BODY_IDS);
export const viewModeSchema = z.enum(VIEW_MODES);
export const sortKeySchema = z.enum(SORT_KEYS);

export const viewCommandSchema = z.discriminatedUnion("type", [
	z.object({
		type: z.literal("set_view"),
		mode: viewModeSchema,
		sortBy: sortKeySchema.optional(),
	}),
	z.object({
		type: z.literal("focus_body"),
		body: bodyIdSchema.nullable(),
	}),
	z.object({
		type: z.literal("highlight_bodies"),
		bodies: z.array(bodyIdSchema),
	}),
	z.object({
		type: z.literal("show_tooltip"),
		body: bodyIdSchema,
		text: z.string().trim().min(1).max(TOOLTIP_MAX_LENGTH),
	}),
	z.object({ type: z.literal("hide_tooltip") }),
	z.object({ type: z.literal("reset_view") }),
]);

export type ViewCommand = z.infer<typeof viewCommandSchema>;
