import { beforeEach, describe, expect, it } from "vitest";
import { LESSON_STEPS } from "../content/lessonSteps.ts";
import { type AppStore, createAppStore } from "./index.ts";
import { selectLessonComplete } from "./sessionSlice.ts";

let store: AppStore;

beforeEach(() => {
	store = createAppStore();
});

describe("the lesson", () => {
	it("opens on the first step", () => {
		expect(store.getState().thread).toEqual([
			{ id: "item-0", kind: "lesson", stepId: LESSON_STEPS[0]?.id },
		]);
		expect(store.getState().stepIndex).toBe(0);
	});

	it("continues to the next step and sets up its view", () => {
		for (let i = 0; i < 4; i++) store.getState().continueLesson();
		const { thread, stepIndex, view } = store.getState();
		expect(stepIndex).toBe(4);
		expect(thread.at(-1)).toMatchObject({ kind: "lesson", stepId: "sizes" });
		expect(view.mode).toBe("sizes");
		expect(view.sortBy).toBe("size");
		expect(view.tooltip?.body).toBe("jupiter");
	});

	it("stops at the last step", () => {
		for (let i = 0; i < LESSON_STEPS.length + 3; i++) {
			store.getState().continueLesson();
		}
		const { thread, stepIndex } = store.getState();
		expect(stepIndex).toBe(LESSON_STEPS.length - 1);
		expect(thread).toHaveLength(LESSON_STEPS.length);
	});

	it("is complete only once the last step has been reached", () => {
		expect(selectLessonComplete(store.getState())).toBe(false);
		for (let i = 1; i < LESSON_STEPS.length; i++) {
			store.getState().continueLesson();
		}
		expect(selectLessonComplete(store.getState())).toBe(true);
	});

	it("replays an earlier step's view without adding to the thread", () => {
		for (let i = 0; i < 5; i++) store.getState().continueLesson();
		const before = store.getState().thread;
		store.getState().replayStep("rocky");
		const { thread, stepIndex, view } = store.getState();
		expect(thread).toBe(before);
		expect(stepIndex).toBe(5);
		expect(view.mode).toBe("orbit");
		expect(view.highlighted).toEqual(["mercury", "venus", "earth", "mars"]);
	});
});

describe("askQuestion", () => {
	it("posts the trimmed question with a unique id", () => {
		store.getState().askQuestion("  Why is Mars red?  ");
		const { thread } = store.getState();
		expect(thread[1]).toEqual({
			id: "item-1",
			kind: "user",
			text: "Why is Mars red?",
		});
		expect(new Set(thread.map((item) => item.id)).size).toBe(thread.length);
	});

	it("ignores an empty question", () => {
		store.getState().askQuestion("   ");
		expect(store.getState().thread).toHaveLength(1);
	});

	it("does not move the lesson on", () => {
		store.getState().askQuestion("Why is Mars red?");
		expect(store.getState().stepIndex).toBe(0);
	});
});
