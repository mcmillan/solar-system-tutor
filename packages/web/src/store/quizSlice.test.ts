import { INITIAL_VIEW_STATE } from "@inkling-exercise/shared";
import { describe, expect, it } from "vitest";
import { LESSON_STEPS } from "../content/lessonSteps.ts";
import { QUESTIONS_BY_ID } from "../content/questionBank.ts";
import { createMemoryStorage } from "../utils/memoryStorage.ts";
import { focusTopics, topicMastery } from "../utils/quiz/mastery.ts";
import { seededRng } from "../utils/random.ts";
import { type AppStore, createAppStore } from "./index.ts";

const NOW = new Date("2026-12-05T12:00:00.000Z");

function storeAfterLesson(storage = createMemoryStorage(), seed = 1) {
	const store = createAppStore({
		rng: seededRng(seed),
		now: () => NOW,
		storage,
	});
	while (!store.getState().lessonCompleted) store.getState().continueLesson();
	return store;
}

/** The question currently on screen, with its right and a wrong option. */
function current(store: AppStore) {
	const { quiz } = store.getState();
	const presented = quiz?.questions[quiz.position];
	const question = presented && QUESTIONS_BY_ID.get(presented.id);
	if (!presented || !question) throw new Error("No question on screen");
	return { presented, question, wrong: question.distractors[0] };
}

/** Takes a whole quiz, answering wrongly on the given topics. */
function takeQuiz(store: AppStore, wrongTopics: string[] = []) {
	store.getState().startQuiz();
	while (store.getState().quiz) {
		const { question, wrong } = current(store);
		store
			.getState()
			.answerQuestion(
				wrongTopics.includes(question.topic) ? wrong : question.correct,
			);
		store.getState().advanceQuiz();
	}
}

describe("starting a quiz", () => {
	it("is not possible until the lesson is finished", () => {
		const store = createAppStore();
		store.getState().startQuiz();
		expect(store.getState().quiz).toBeNull();
	});

	it("posts the first question and resets the diagram", () => {
		const store = storeAfterLesson();
		store.getState().focusOn("mars");
		store.getState().startQuiz();

		const { quiz, thread, view } = store.getState();
		expect(quiz?.questions).toHaveLength(6);
		expect(quiz?.position).toBe(0);
		expect(view).toEqual(INITIAL_VIEW_STATE);
		expect(thread.at(-1)).toMatchObject({
			kind: "quiz-question",
			number: 1,
			total: 6,
			chosen: null,
		});
	});

	it("shows each question's four options in a shuffled order", () => {
		const store = storeAfterLesson();
		store.getState().startQuiz();
		const orders = new Set<number>();
		for (const presented of store.getState().quiz?.questions ?? []) {
			const question = QUESTIONS_BY_ID.get(presented.id);
			expect([...presented.options].sort()).toEqual(
				[question?.correct, ...(question?.distractors ?? [])].sort(),
			);
			orders.add(presented.options.indexOf(question?.correct ?? ""));
		}
		expect(orders.size).toBeGreaterThan(1);
	});

	it("blocks questions to the tutor while it runs", async () => {
		const store = storeAfterLesson();
		store.getState().startQuiz();
		const length = store.getState().thread.length;
		await store.getState().askQuestion("What is the answer?");
		expect(store.getState().thread).toHaveLength(length);
	});
});

describe("answering", () => {
	it("records the answer, marks the card and highlights what it was about", () => {
		const store = storeAfterLesson();
		store.getState().startQuiz();
		const { question, wrong } = current(store);

		store.getState().answerQuestion(wrong);

		expect(store.getState().quiz?.answers).toEqual([
			{
				questionId: question.id,
				topic: question.topic,
				chosen: wrong,
				correct: false,
			},
		]);
		expect(store.getState().thread.at(-1)).toMatchObject({ chosen: wrong });
		expect(store.getState().view.highlighted).toEqual(question.bodies);
	});

	it("ignores a second answer to the same question, and options not on the card", () => {
		const store = storeAfterLesson();
		store.getState().startQuiz();
		const { question, wrong } = current(store);

		store.getState().answerQuestion("Pluto");
		expect(store.getState().quiz?.answers).toHaveLength(0);

		store.getState().answerQuestion(wrong);
		store.getState().answerQuestion(question.correct);
		expect(store.getState().quiz?.answers).toHaveLength(1);
		expect(store.getState().quiz?.answers[0]?.correct).toBe(false);
	});

	it("does not move on until the current question is answered", () => {
		const store = storeAfterLesson();
		store.getState().startQuiz();
		store.getState().advanceQuiz();
		expect(store.getState().quiz?.position).toBe(0);
	});

	it("moves to the next question with a neutral diagram", () => {
		const store = storeAfterLesson();
		store.getState().startQuiz();
		store.getState().answerQuestion(current(store).question.correct);
		store.getState().advanceQuiz();

		expect(store.getState().quiz?.position).toBe(1);
		expect(store.getState().view).toEqual(INITIAL_VIEW_STATE);
		expect(store.getState().thread.at(-1)).toMatchObject({
			kind: "quiz-question",
			number: 2,
			chosen: null,
		});
	});
});

describe("finishing", () => {
	it("records the attempt and posts the results", () => {
		const store = storeAfterLesson();
		takeQuiz(store, ["motion", "moons"]);

		const { attempts, quiz, thread } = store.getState();
		expect(quiz).toBeNull();
		expect(attempts).toHaveLength(1);
		expect(attempts[0]?.completedAt).toBe(NOW.toISOString());
		expect(attempts[0]?.answers.filter((a) => a.correct)).toHaveLength(4);
		expect(thread.at(-1)).toMatchObject({
			kind: "quiz-results",
			attemptIndex: 0,
		});
	});

	it("tailors the next quiz to the topics missed, and shows the learner improving", () => {
		const store = storeAfterLesson();
		takeQuiz(store, ["motion", "moons"]);
		expect(focusTopics(store.getState().attempts).sort()).toEqual(
			["moons", "motion"].sort(),
		);

		store.getState().startQuiz();
		const topics = store.getState().quiz?.questions.map((q) => q.topic) ?? [];
		expect(topics.filter((topic) => topic === "motion")).toHaveLength(2);
		expect(topics.filter((topic) => topic === "moons")).toHaveLength(2);

		// Answer everything correctly this time.
		while (store.getState().quiz) {
			store.getState().answerQuestion(current(store).question.correct);
			store.getState().advanceQuiz();
		}
		const { attempts } = store.getState();
		expect(topicMastery(attempts.slice(0, 1), "motion")).toBe(0);
		expect(topicMastery(attempts, "motion")).toBeCloseTo(2 / 3);
		expect(store.getState().thread.at(-1)).toMatchObject({ attemptIndex: 1 });
	});
});

describe("saved progress", () => {
	it("survives a reload, returning the learner to the end of the lesson with their results", () => {
		const storage = createMemoryStorage();
		const before = storeAfterLesson(storage);
		takeQuiz(before, ["size"]);

		const after = createAppStore({ storage });
		const { attempts, lessonCompleted, thread, stepIndex, quiz } =
			after.getState();
		expect(lessonCompleted).toBe(true);
		expect(attempts).toEqual(before.getState().attempts);
		expect(stepIndex).toBe(LESSON_STEPS.length - 1);
		expect(thread).toHaveLength(LESSON_STEPS.length + 1);
		expect(thread.at(-1)).toMatchObject({
			kind: "quiz-results",
			attemptIndex: 0,
		});
		expect(quiz).toBeNull();
	});

	it("does not save a quiz that was abandoned part-way", () => {
		const storage = createMemoryStorage();
		const before = storeAfterLesson(storage);
		before.getState().startQuiz();
		before.getState().answerQuestion(current(before).question.correct);

		const after = createAppStore({ storage });
		expect(after.getState().quiz).toBeNull();
		expect(after.getState().attempts).toEqual([]);
	});

	it("starts a new learner at the first step", () => {
		const store = createAppStore({ storage: createMemoryStorage() });
		expect(store.getState().thread).toHaveLength(1);
		expect(store.getState().stepIndex).toBe(0);
	});

	it("can be reset, which returns the whole app to the start", () => {
		const storage = createMemoryStorage();
		const store = storeAfterLesson(storage);
		takeQuiz(store, ["size"]);
		store.getState().startQuiz();

		store.getState().resetProgress();

		const state = store.getState();
		expect(state.attempts).toEqual([]);
		expect(state.lessonCompleted).toBe(false);
		expect(state.quiz).toBeNull();
		expect(state.thread).toHaveLength(1);
		expect(state.stepIndex).toBe(0);
		expect(state.view).toEqual(INITIAL_VIEW_STATE);
		expect(createAppStore({ storage }).getState().lessonCompleted).toBe(false);
	});
});
