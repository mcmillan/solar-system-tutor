import { TOPICS, type TopicId } from "@solar-system-tutor/shared";
import type { AnswerRecord, Question } from "./types.ts";

/**
 * What the app asks the tutor when the learner wants to brush up on a topic
 * after a quiz. It names the questions they missed and quotes how the lesson
 * put it, so that the tutor can explain the same idea a different way. The
 * system prompt tells the tutor how to respond to this block.
 */
export function formatReviewRequest(
	topic: TopicId,
	missed: readonly AnswerRecord[],
	questions: ReadonlyMap<string, Question>,
	lessonText: readonly string[],
): string {
	const mistakes = missed.flatMap((answer) => {
		const question = questions.get(answer.questionId);
		return question
			? [
					`- "${question.prompt}" They answered "${answer.chosen}". The right answer is "${question.correct}".`,
				]
			: [];
	});

	return [
		"<review_request>",
		`Topic: ${TOPICS[topic].label}`,
		"Quiz questions the learner just got wrong:",
		...mistakes,
		"How the lesson explained this topic:",
		// The lesson marks key terms with asterisks, which add nothing here.
		...lessonText.map(
			(text) => `> ${text.replaceAll("**", "").replaceAll("\n\n", " ")}`,
		),
		"</review_request>",
	].join("\n");
}

/** The request as the learner sees it in the conversation. */
export function reviewRequestLabel(topic: TopicId): string {
	return `Help me brush up on ${TOPICS[topic].label.toLowerCase()}`;
}
