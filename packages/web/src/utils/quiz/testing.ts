import type { TopicId } from "@solar-system-tutor/shared";
import { QUESTION_BANK } from "../../content/questionBank.ts";
import type { Attempt } from "./types.ts";

/**
 * Builds an attempt for tests from a compact description: for each topic, a
 * string of `y` (right) and `n` (wrong) answers. Questions are taken from the
 * bank in order, starting at `offset` within each topic.
 */
export function attemptOf(
	results: Partial<Record<TopicId, string>>,
	offset = 0,
): Attempt {
	const answers = Object.entries(results).flatMap(([topic, marks]) => {
		const questions = QUESTION_BANK.filter((q) => q.topic === topic);
		return [...marks].map((mark, index) => {
			const question = questions[(offset + index) % questions.length];
			if (!question) throw new Error(`No questions for ${topic}`);
			const correct = mark === "y";
			return {
				questionId: question.id,
				topic: topic as TopicId,
				chosen: correct ? question.correct : question.distractors[0],
				correct,
			};
		});
	});
	return { completedAt: "2026-01-01T00:00:00.000Z", answers };
}

/** A first attempt: one question per topic, with these topics answered wrongly. */
export function firstAttempt(...wrong: TopicId[]): Attempt {
	const mark = (topic: TopicId) => (wrong.includes(topic) ? "n" : "y");
	return attemptOf({
		order: mark("order"),
		size: mark("size"),
		composition: mark("composition"),
		atmosphere: mark("atmosphere"),
		motion: mark("motion"),
		moons: mark("moons"),
	});
}
