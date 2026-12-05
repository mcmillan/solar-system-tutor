import type { ChatMessage } from "@solar-system-tutor/shared";
import { INITIAL_VIEW_STATE } from "@solar-system-tutor/shared";
import { describe, expect, it, vi } from "vitest";
import type { StreamChat } from "../api/chat.ts";
import { LESSON_STEPS } from "../content/lessonSteps.ts";
import { QUESTIONS_BY_ID } from "../content/questionBank.ts";
import { createMemoryStorage } from "../utils/memoryStorage.ts";
import { focusTopics, topicMastery } from "../utils/quiz/mastery.ts";
import { seededRng } from "../utils/random.ts";
import { type AppStore, createAppStore } from "./index.ts";
import { selectPane } from "./quizSlice.ts";

const NOW = new Date("2026-12-05T12:00:00.000Z");

function storeAfterLesson(
	storage = createMemoryStorage(),
	seed = 1,
	streamChat?: StreamChat,
) {
	const store = createAppStore({
		rng: seededRng(seed),
		now: () => NOW,
		storage,
		...(streamChat && { streamChat }),
	});
	while (!store.getState().lessonCompleted) store.getState().continueLesson();
	return store;
}

const pane = (store: AppStore) => selectPane(store.getState());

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
		const miss = wrongTopics.includes(question.topic);
		store.getState().answerQuestion(miss ? wrong : question.correct);
		store.getState().advanceQuiz();
	}
}

describe("starting a quiz", () => {
	it("is not possible until the lesson is finished", () => {
		const store = createAppStore();
		store.getState().startQuiz();
		expect(pane(store)).toBe("lesson");
	});

	it("takes over the pane with the first question and resets the diagram", () => {
		const store = storeAfterLesson();
		const thread = store.getState().thread;
		store.getState().focusOn("mars");
		expect(pane(store)).toBe("lesson");

		store.getState().startQuiz();

		const { quiz, view } = store.getState();
		expect(pane(store)).toBe("quiz");
		expect(quiz?.questions).toHaveLength(6);
		expect(quiz?.position).toBe(0);
		expect(view).toEqual(INITIAL_VIEW_STATE);
		// The conversation is left exactly as it was.
		expect(store.getState().thread).toBe(thread);
	});

	it("shows each question's four options in a shuffled order", () => {
		const store = storeAfterLesson();
		store.getState().startQuiz();
		const positions = new Set<number>();
		for (const presented of store.getState().quiz?.questions ?? []) {
			const question = QUESTIONS_BY_ID.get(presented.id);
			expect([...presented.options].sort()).toEqual(
				[question?.correct, ...(question?.distractors ?? [])].sort(),
			);
			positions.add(presented.options.indexOf(question?.correct ?? ""));
		}
		expect(positions.size).toBeGreaterThan(1);
	});

	it("blocks questions to the tutor while it runs", async () => {
		const store = storeAfterLesson();
		store.getState().startQuiz();
		const { thread } = store.getState();
		await store.getState().askQuestion("What is the answer?");
		expect(store.getState().thread).toBe(thread);
	});
});

describe("answering", () => {
	it("records the answer and highlights what the question was about", () => {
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
		expect(store.getState().view.highlighted).toEqual(question.bodies);
	});

	it("ignores a second answer to the same question, and options not offered", () => {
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
		expect(store.getState().quiz?.answers).toHaveLength(1);
		expect(store.getState().view).toEqual(INITIAL_VIEW_STATE);
	});

	it("can be left part-way, which records nothing", () => {
		const store = storeAfterLesson();
		store.getState().startQuiz();
		store.getState().answerQuestion(current(store).wrong);

		store.getState().leaveQuiz();

		expect(pane(store)).toBe("lesson");
		expect(store.getState().attempts).toEqual([]);
		expect(store.getState().view).toEqual(INITIAL_VIEW_STATE);
	});
});

describe("finishing", () => {
	it("records the attempt and shows the results", () => {
		const store = storeAfterLesson();
		const thread = store.getState().thread;
		takeQuiz(store, ["motion", "moons"]);

		const { attempts } = store.getState();
		expect(pane(store)).toBe("results");
		expect(attempts).toHaveLength(1);
		expect(attempts[0]?.completedAt).toBe(NOW.toISOString());
		expect(attempts[0]?.answers.filter((a) => a.correct)).toHaveLength(4);
		expect(store.getState().thread).toBe(thread);
	});

	it("returns from the results to the lesson, and can reopen them", () => {
		const store = storeAfterLesson();
		takeQuiz(store);
		store.getState().closeResults();
		expect(pane(store)).toBe("lesson");
		store.getState().openResults();
		expect(pane(store)).toBe("results");
	});

	it("has no results to open before the first attempt", () => {
		const store = storeAfterLesson();
		store.getState().openResults();
		expect(pane(store)).toBe("lesson");
	});

	it("has the tutor re-explain a missed topic, back in the lesson", async () => {
		const requests: ChatMessage[][] = [];
		const store = storeAfterLesson(
			createMemoryStorage(),
			1,
			async function* (messages) {
				requests.push(messages);
				yield {
					type: "text",
					text: "Think of moons as company the giants keep.",
				};
				yield {
					type: "done",
					stopReason: "end_turn",
					content: [{ type: "text" }],
				};
			},
		);
		takeQuiz(store, ["moons"]);
		const missed = store
			.getState()
			.attempts[0]?.answers.find((a) => !a.correct);
		const question = QUESTIONS_BY_ID.get(missed?.questionId ?? "");

		await store.getState().reviewTopic("moons");

		expect(pane(store)).toBe("lesson");
		expect(store.getState().thread.slice(-2)).toMatchObject([
			{ kind: "user", text: "Help me brush up on moons and rings" },
			{
				kind: "tutor",
				text: "Think of moons as company the giants keep.",
				status: "done",
			},
		]);
		// The tutor is told what was missed and how the lesson put it.
		const sent = requests[0]?.[0]?.content as string;
		expect(sent).toContain("<app_state>");
		expect(sent).toContain("<review_request>\nTopic: Moons and rings");
		expect(sent).toContain(
			`"${question?.prompt}" They answered "${missed?.chosen}". The right answer is "${question?.correct}".`,
		);
		expect(sent).toContain("> The farther a planet is from the Sun");
	});

	it("falls back to the lesson step when the tutor cannot answer", async () => {
		const store = storeAfterLesson();
		takeQuiz(store, ["moons"]);
		vi.spyOn(console, "error").mockImplementation(() => {});

		await store.getState().reviewTopic("moons");

		expect(pane(store)).toBe("lesson");
		expect(store.getState().thread.slice(-3)).toMatchObject([
			{ kind: "user", text: "Help me brush up on moons and rings" },
			{ kind: "tutor", status: "error" },
			{ kind: "lesson", stepId: "motion-and-moons" },
		]);
		expect(store.getState().view.mode).toBe("sizes");
	});

	it("tailors the next quiz to the topics missed, and shows the learner improving", () => {
		const store = storeAfterLesson();
		takeQuiz(store, ["motion", "moons"]);
		expect(focusTopics(store.getState().attempts).sort()).toEqual([
			"moons",
			"motion",
		]);

		// A retake can be started straight from the results.
		store.getState().startQuiz();
		expect(pane(store)).toBe("quiz");
		const topics = store.getState().quiz?.questions.map((q) => q.topic) ?? [];
		expect(topics.filter((topic) => topic === "motion")).toHaveLength(2);
		expect(topics.filter((topic) => topic === "moons")).toHaveLength(2);

		// Answer everything correctly this time.
		while (store.getState().quiz) {
			store.getState().answerQuestion(current(store).question.correct);
			store.getState().advanceQuiz();
		}
		const { attempts } = store.getState();
		expect(attempts).toHaveLength(2);
		expect(topicMastery(attempts.slice(0, 1), "motion")).toBe(0);
		expect(topicMastery(attempts, "motion")).toBeCloseTo(2 / 3);
	});
});

describe("saved progress", () => {
	it("survives a reload, returning the learner to the end of the lesson with their history", () => {
		const storage = createMemoryStorage();
		const before = storeAfterLesson(storage);
		takeQuiz(before, ["size"]);

		const after = createAppStore({ storage });
		const { attempts, lessonCompleted, thread, stepIndex } = after.getState();
		expect(lessonCompleted).toBe(true);
		expect(attempts).toEqual(before.getState().attempts);
		expect(stepIndex).toBe(LESSON_STEPS.length - 1);
		expect(thread).toHaveLength(LESSON_STEPS.length);
		expect(pane(after)).toBe("lesson");
		after.getState().openResults();
		expect(pane(after)).toBe("results");
	});

	it("does not save a quiz that was abandoned part-way", () => {
		const storage = createMemoryStorage();
		const before = storeAfterLesson(storage);
		before.getState().startQuiz();
		before.getState().answerQuestion(current(before).question.correct);

		const after = createAppStore({ storage });
		expect(pane(after)).toBe("lesson");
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

		store.getState().resetProgress();

		const state = store.getState();
		expect(state.attempts).toEqual([]);
		expect(state.lessonCompleted).toBe(false);
		expect(pane(store)).toBe("lesson");
		expect(state.thread).toHaveLength(1);
		expect(state.stepIndex).toBe(0);
		expect(state.view).toEqual(INITIAL_VIEW_STATE);
		expect(createAppStore({ storage }).getState().lessonCompleted).toBe(false);
	});
});
