import type { StateCreator } from "zustand";
import { LESSON_STEPS, type LessonStep } from "../content/lessonSteps.ts";
import type { Store } from "./index.ts";
import { runViewCommands } from "./viewCommands.ts";

/** One entry in the conversation shown in the right-hand pane. */
export type ThreadItem =
	| { id: string; kind: "lesson"; stepId: string }
	| { id: string; kind: "user"; text: string }
	| { id: string; kind: "notice"; text: string };

/** A thread item before the store has given it an id. */
type NewThreadItem = ThreadItem extends infer Item
	? Item extends ThreadItem
		? Omit<Item, "id">
		: never
	: never;

export type SessionSlice = {
	thread: ThreadItem[];
	/** Index in LESSON_STEPS of the furthest step shown so far. */
	stepIndex: number;

	/** Shows the next lesson step and sets up its view. No-op on the last step. */
	continueLesson: () => void;
	/** Sets the view up for a step again, without adding to the thread. */
	replayStep: (stepId: string) => void;
	/** Posts a question from the learner. */
	askQuestion: (text: string) => void;
};

const firstStep = LESSON_STEPS[0] as LessonStep;

export const createSessionSlice: StateCreator<Store, [], [], SessionSlice> = (
	set,
	get,
	store,
) => {
	const append = (...items: NewThreadItem[]) =>
		set((state) => ({
			thread: [
				...state.thread,
				...items.map(
					(item, offset) =>
						({
							...item,
							id: `item-${state.thread.length + offset}`,
						}) as ThreadItem,
				),
			],
		}));

	return {
		// The lesson opens on its first step. That step's view is the initial
		// view, so there are no commands to run (a test checks this holds).
		thread: [{ id: "item-0", kind: "lesson", stepId: firstStep.id }],
		stepIndex: 0,

		continueLesson: () => {
			const nextIndex = get().stepIndex + 1;
			const step = LESSON_STEPS[nextIndex];
			if (!step) return;
			set({ stepIndex: nextIndex });
			append({ kind: "lesson", stepId: step.id });
			runViewCommands(store, step.commands);
		},

		replayStep: (stepId) => {
			const step = LESSON_STEPS.find((candidate) => candidate.id === stepId);
			if (step) runViewCommands(store, step.commands);
		},

		askQuestion: (text) => {
			const question = text.trim();
			if (!question) return;
			append(
				{ kind: "user", text: question },
				{
					kind: "notice",
					text: "The tutor is not connected yet. It will answer questions here from the next milestone.",
				},
			);
		},
	};
};

/** True once the learner has reached the final lesson step. */
export const selectLessonComplete = (state: Store) =>
	state.stepIndex >= LESSON_STEPS.length - 1;
