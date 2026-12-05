import { TOPIC_IDS, type TopicId } from "@solar-system-tutor/shared";
import { describe, expect, it } from "vitest";
import { QUESTION_BANK } from "../../content/questionBank.ts";
import { seededRng } from "../random.ts";
import { planQuiz, QUIZ_LENGTH, selectQuestions } from "./select.ts";
import { attemptOf, firstAttempt } from "./testing.ts";
import type { Attempt, Question } from "./types.ts";

const countByTopic = (questions: Question[]) =>
	Object.fromEntries(
		TOPIC_IDS.map((topic) => [
			topic,
			questions.filter((q) => q.topic === topic).length,
		]),
	) as Record<TopicId, number>;

const select = (attempts: Attempt[], seed = 1) =>
	selectQuestions(QUESTION_BANK, attempts, seededRng(seed));

describe("the first quiz", () => {
	it("asks one question on every topic", () => {
		for (let seed = 0; seed < 20; seed++) {
			const questions = select([], seed);
			expect(questions).toHaveLength(QUIZ_LENGTH);
			expect(Object.values(countByTopic(questions))).toEqual([
				1, 1, 1, 1, 1, 1,
			]);
		}
	});

	it("varies with the random source and is repeatable for a given seed", () => {
		const ids = (seed: number) => select([], seed).map((q) => q.id);
		expect(ids(1)).toEqual(ids(1));
		expect(
			new Set([1, 2, 3, 4, 5].map((seed) => ids(seed).join())).size,
		).toBeGreaterThan(1);
	});
});

describe("a follow-up quiz", () => {
	it("asks two questions on each of the two weakest topics, and one on two others", () => {
		const attempts = [firstAttempt("motion", "moons")];
		expect(planQuiz(attempts).map((entry) => entry.count)).toEqual([
			2, 2, 1, 1,
		]);
		for (let seed = 0; seed < 20; seed++) {
			const counts = countByTopic(select(attempts, seed));
			expect(counts.motion).toBe(2);
			expect(counts.moons).toBe(2);
			expect(Object.values(counts).reduce((a, b) => a + b)).toBe(QUIZ_LENGTH);
		}
	});

	it("gives a single weak topic two questions and spreads the rest", () => {
		const counts = countByTopic(select([firstAttempt("size")]));
		expect(counts.size).toBe(2);
		expect(Object.values(counts).sort()).toEqual([0, 1, 1, 1, 1, 2]);
	});

	it("goes back to one question per topic after a perfect attempt", () => {
		const counts = countByTopic(select([firstAttempt()]));
		expect(Object.values(counts)).toEqual([1, 1, 1, 1, 1, 1]);
	});

	it("still concentrates on only two topics when more than two are weak", () => {
		const attempts = [firstAttempt("order", "size", "motion", "moons")];
		const counts = Object.values(countByTopic(select(attempts))).sort();
		expect(counts).toEqual([0, 0, 1, 1, 2, 2]);
	});

	it("prefers questions the learner has not seen", () => {
		const attempts = [firstAttempt("motion", "moons")];
		const seen = new Set(attempts[0]?.answers.map((a) => a.questionId));
		for (let seed = 0; seed < 20; seed++) {
			for (const question of select(attempts, seed)) {
				expect(seen.has(question.id)).toBe(false);
			}
		}
	});

	it("brings back missed questions before ones answered correctly, once a topic is used up", () => {
		// Five of the six motion questions seen: the first wrong, the rest right.
		const attempts = [attemptOf({ motion: "nyyyy" }), firstAttempt("motion")];
		const motion = QUESTION_BANK.filter((q) => q.topic === "motion");
		const [missed, unseen] = [motion[0], motion[5]];
		for (let seed = 0; seed < 20; seed++) {
			const picked = select(attempts, seed)
				.filter((q) => q.topic === "motion")
				.map((q) => q.id);
			expect(picked.sort()).toEqual([missed?.id, unseen?.id].sort());
		}
	});

	it("never repeats a question within one quiz", () => {
		const attempts = [
			firstAttempt("motion", "moons"),
			attemptOf({ motion: "nn", moons: "nn" }, 1),
		];
		for (let seed = 0; seed < 20; seed++) {
			const ids = select(attempts, seed).map((q) => q.id);
			expect(new Set(ids).size).toBe(ids.length);
		}
	});
});
