import {
	INITIAL_VIEW_STATE,
	TOPIC_IDS,
	viewCommandSchema,
} from "@solar-system-tutor/shared";
import { describe, expect, it } from "vitest";
import { createAppStore } from "../store/index.ts";
import { runViewCommands } from "../store/viewCommands.ts";
import { LESSON_STEPS } from "./lessonSteps.ts";

describe("lesson steps", () => {
	it("have unique ids", () => {
		const ids = LESSON_STEPS.map((step) => step.id);
		expect(new Set(ids).size).toBe(ids.length);
	});

	it("only use valid view commands", () => {
		for (const step of LESSON_STEPS) {
			for (const command of step.commands) {
				expect(() => viewCommandSchema.parse(command)).not.toThrow();
			}
		}
	});

	it("each set the view themselves, so any step can be replayed on its own", () => {
		for (const step of LESSON_STEPS) {
			expect(["reset_view", "set_view"]).toContain(step.commands[0]?.type);
		}
	});

	it("each offer two suggested questions", () => {
		for (const step of LESSON_STEPS) expect(step.suggestions).toHaveLength(2);
	});

	it("teach every quiz topic at least once", () => {
		const taught = new Set(LESSON_STEPS.flatMap((step) => step.topics));
		for (const topic of TOPIC_IDS) expect(taught).toContain(topic);
	});

	it("start from the view the app opens with", () => {
		const store = createAppStore();
		runViewCommands(store, LESSON_STEPS[0]?.commands ?? []);
		expect(store.getState().view).toEqual(INITIAL_VIEW_STATE);
	});
});
