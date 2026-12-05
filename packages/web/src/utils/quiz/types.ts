import type { BodyId, TopicId } from "@solar-system-tutor/shared";

/** A multiple-choice question in the bank. */
export type Question = {
	id: string;
	topic: TopicId;
	prompt: string;
	correct: string;
	/** Three wrong answers. They are shuffled with the right one when shown. */
	distractors: [string, string, string];
	/** Shown once the learner has answered, right or wrong. */
	explanation: string;
	/** Bodies to highlight on the diagram once the learner has answered. */
	bodies: BodyId[];
};

/** A learner's answer to one question. */
export type AnswerRecord = {
	questionId: string;
	topic: TopicId;
	chosen: string;
	correct: boolean;
};

/** One completed run through the quiz. */
export type Attempt = {
	/** When the attempt was finished, as an ISO 8601 string. */
	completedAt: string;
	answers: AnswerRecord[];
};
