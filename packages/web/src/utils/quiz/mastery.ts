import { TOPIC_IDS, type TopicId } from "@solar-system-tutor/shared";
import type { AnswerRecord, Attempt } from "./types.ts";

/**
 * How many of a topic's most recent answers count towards its mastery. A
 * short window lets the score move visibly from one attempt to the next.
 */
export const MASTERY_WINDOW = 4;

function answersFor(attempts: readonly Attempt[], topic: TopicId) {
	return attempts.flatMap((attempt) =>
		attempt.answers.filter((answer) => answer.topic === topic),
	);
}

/**
 * The share of a topic's most recent answers that were right, from 0 to 1,
 * or null if the topic has never been tested.
 */
export function topicMastery(
	attempts: readonly Attempt[],
	topic: TopicId,
): number | null {
	const recent = answersFor(attempts, topic).slice(-MASTERY_WINDOW);
	if (recent.length === 0) return null;
	return recent.filter((answer) => answer.correct).length / recent.length;
}

const wrongIn = (attempt: Attempt | undefined, topic: TopicId) =>
	attempt?.answers.some((a) => a.topic === topic && !a.correct) ?? false;

/** Index of the last attempt that tested a topic, or -1 if none did. */
const lastTested = (attempts: readonly Attempt[], topic: TopicId) =>
	attempts.findLastIndex((attempt) =>
		attempt.answers.some((answer) => answer.topic === topic),
	);

/**
 * The topics in the order the next quiz should favour them: lowest mastery
 * first. Ties go to a topic missed in the latest attempt, then to the one
 * tested least recently, so that strong topics are revisited in rotation.
 */
export function rankTopics(attempts: readonly Attempt[]): TopicId[] {
	const latest = attempts.at(-1);
	const key = (topic: TopicId) =>
		[
			// A topic never tested goes first: nothing is known about it.
			topicMastery(attempts, topic) ?? -1,
			wrongIn(latest, topic) ? 0 : 1,
			lastTested(attempts, topic),
		] as const;
	return [...TOPIC_IDS].sort((a, b) => {
		const [keyA, keyB] = [key(a), key(b)];
		return keyA[0] - keyB[0] || keyA[1] - keyB[1] || keyA[2] - keyB[2];
	});
}

/**
 * The topics the next quiz will concentrate on: the weakest two that the
 * learner has not yet mastered. Empty before the first attempt, and when
 * every topic is at full marks.
 */
export function focusTopics(attempts: readonly Attempt[]): TopicId[] {
	if (attempts.length === 0) return [];
	return rankTopics(attempts)
		.filter((topic) => (topicMastery(attempts, topic) ?? 0) < 1)
		.slice(0, 2);
}

export const scoreOf = (attempt: Attempt) =>
	attempt.answers.filter((answer) => answer.correct).length;

export type TopicProgress = {
	topic: TopicId;
	/** Questions on this topic in this attempt, and how many were right. */
	asked: number;
	correct: number;
	mastery: number | null;
	/** Mastery before this attempt, or null if the topic was then untested. */
	previousMastery: number | null;
};

export type AttemptSummary = {
	/** 1 for the first attempt. */
	number: number;
	score: number;
	total: number;
	previousScore: number | null;
	/** The score of every attempt up to and including this one. */
	scores: number[];
	topics: TopicProgress[];
	/** Topics with a wrong answer in this attempt, and the answers missed. */
	brushUp: { topic: TopicId; missed: AnswerRecord[] }[];
	/** Questions answered wrongly in an earlier attempt and correctly in this one. */
	recovered: number;
};

/** Everything the results card shows for one attempt. */
export function summariseAttempt(
	attempts: readonly Attempt[],
	index: number,
): AttemptSummary {
	const attempt = attempts[index];
	if (!attempt) throw new Error(`No attempt at index ${index}`);
	const upToHere = attempts.slice(0, index + 1);
	const before = attempts.slice(0, index);
	const previous = before.at(-1);

	const missedBefore = new Set(
		before
			.flatMap((a) => a.answers.filter((x) => !x.correct))
			.map((x) => x.questionId),
	);

	return {
		number: index + 1,
		score: scoreOf(attempt),
		total: attempt.answers.length,
		previousScore: previous ? scoreOf(previous) : null,
		scores: upToHere.map(scoreOf),
		topics: TOPIC_IDS.map((topic) => {
			const answers = attempt.answers.filter((a) => a.topic === topic);
			return {
				topic,
				asked: answers.length,
				correct: answers.filter((a) => a.correct).length,
				mastery: topicMastery(upToHere, topic),
				previousMastery: topicMastery(before, topic),
			};
		}),
		brushUp: TOPIC_IDS.map((topic) => ({
			topic,
			missed: attempt.answers.filter((a) => a.topic === topic && !a.correct),
		})).filter((entry) => entry.missed.length > 0),
		recovered: attempt.answers.filter(
			(a) => a.correct && missedBefore.has(a.questionId),
		).length,
	};
}
