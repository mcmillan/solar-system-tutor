import { INITIAL_VIEW_STATE } from "@solar-system-tutor/shared";
import type { Attempt } from "../utils/quiz/types.ts";
import type { SliceCreator } from "./index.ts";
import { initialSession } from "./sessionSlice.ts";

/**
 * What the learner has achieved. This is the only slice saved to the
 * browser's storage, so it survives a reload.
 */
export type ProgressSlice = {
	/** True once the learner has reached the last lesson step. */
	lessonCompleted: boolean;
	/** Every completed quiz attempt, oldest first. */
	attempts: Attempt[];

	markLessonCompleted: () => void;
	recordAttempt: (attempt: Attempt) => void;
	/** Forgets all progress and returns the whole app to its starting point. */
	resetProgress: () => void;
};

/** The part of the store that is saved. */
export type PersistedProgress = Pick<
	ProgressSlice,
	"lessonCompleted" | "attempts"
>;

export const createProgressSlice: SliceCreator<ProgressSlice> = (set) => ({
	lessonCompleted: false,
	attempts: [],

	markLessonCompleted: () => set({ lessonCompleted: true }),
	recordAttempt: (attempt) =>
		set((state) => ({ attempts: [...state.attempts, attempt] })),
	resetProgress: () =>
		set({
			lessonCompleted: false,
			attempts: [],
			quiz: null,
			showingResults: false,
			view: INITIAL_VIEW_STATE,
			manualCamera: null,
			...initialSession(),
		}),
});
