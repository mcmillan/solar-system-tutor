import { TOPIC_IDS, type TopicId } from "@solar-system-tutor/shared";
import { type Rng, shuffle } from "../random.ts";
import { focusTopics, rankTopics } from "./mastery.ts";
import type { Attempt, Question } from "./types.ts";

export const QUIZ_LENGTH = 6;
/** Questions asked on each topic the quiz is concentrating on. */
const FOCUS_QUESTIONS = 2;

/**
 * How many questions the next quiz asks on each topic.
 *
 * The first quiz, and any quiz taken with full marks everywhere, asks one
 * question per topic. Otherwise the weakest topics get two questions each,
 * and the remaining places go one each to the next topics in rank order, so
 * that stronger topics are still checked.
 */
export function planQuiz(
	attempts: readonly Attempt[],
): { topic: TopicId; count: number }[] {
	const focus = focusTopics(attempts);
	if (focus.length === 0) {
		return TOPIC_IDS.map((topic) => ({ topic, count: 1 }));
	}
	const others = rankTopics(attempts).filter((topic) => !focus.includes(topic));
	const places = QUIZ_LENGTH - focus.length * FOCUS_QUESTIONS;
	return [
		...focus.map((topic) => ({ topic, count: FOCUS_QUESTIONS })),
		...others.slice(0, places).map((topic) => ({ topic, count: 1 })),
	];
}

/**
 * Picks questions on one topic, preferring ones the learner has never seen,
 * then ones they last got wrong, then ones they last got right.
 */
function pickFromTopic(
	bank: readonly Question[],
	topic: TopicId,
	count: number,
	attempts: readonly Attempt[],
	rng: Rng,
): Question[] {
	const lastResult = new Map<string, boolean>();
	for (const attempt of attempts) {
		for (const answer of attempt.answers) {
			lastResult.set(answer.questionId, answer.correct);
		}
	}
	const tier = (question: Question) => {
		const result = lastResult.get(question.id);
		return result === undefined ? 0 : result ? 2 : 1;
	};
	// Shuffle first, then stable-sort by tier: random within each tier.
	return shuffle(
		bank.filter((question) => question.topic === topic),
		rng,
	)
		.sort((a, b) => tier(a) - tier(b))
		.slice(0, count);
}

/** Chooses the questions for the next quiz, in the order they will be asked. */
export function selectQuestions(
	bank: readonly Question[],
	attempts: readonly Attempt[],
	rng: Rng,
): Question[] {
	const chosen = planQuiz(attempts).flatMap(({ topic, count }) =>
		pickFromTopic(bank, topic, count, attempts, rng),
	);
	return shuffle(chosen, rng);
}
