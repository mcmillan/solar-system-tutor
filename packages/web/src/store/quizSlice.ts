import type { TopicId } from "@inkling-exercise/shared";
import { QUESTION_BANK, QUESTIONS_BY_ID } from "../content/questionBank.ts";
import { selectQuestions } from "../utils/quiz/select.ts";
import type { AnswerRecord } from "../utils/quiz/types.ts";
import { type Rng, shuffle } from "../utils/random.ts";
import type { SliceCreator, Store } from "./index.ts";
import { selectLessonComplete } from "./sessionSlice.ts";

/** A question as shown to the learner, with its options in display order. */
export type PresentedQuestion = {
	id: string;
	topic: TopicId;
	prompt: string;
	options: string[];
};

export type QuizSlice = {
	/** The quiz in progress, or null when none is. */
	quiz: {
		questions: PresentedQuestion[];
		/** Index of the question currently on screen. */
		position: number;
		/** Answers so far: one per question up to and including `position`. */
		answers: AnswerRecord[];
	} | null;

	/**
	 * Starts a quiz tailored to the learner's history. While it runs, the
	 * diagram is locked to a neutral view so answers cannot be looked up.
	 */
	startQuiz: () => void;
	/** Records the answer to the current question and reveals the result. */
	answerQuestion: (option: string) => void;
	/** Moves to the next question, or finishes the quiz after the last one. */
	advanceQuiz: () => void;
};

export const createQuizSlice =
	(rng: Rng, now: () => Date): SliceCreator<QuizSlice> =>
	(set, get) => {
		const postQuestion = (questions: PresentedQuestion[], position: number) => {
			const question = questions[position];
			if (!question) return;
			get().postItem({
				kind: "quiz-question",
				question,
				number: position + 1,
				total: questions.length,
				chosen: null,
			});
		};

		return {
			quiz: null,

			startQuiz: () => {
				const state = get();
				if (state.quiz || state.asking || !selectLessonComplete(state)) return;

				const questions = selectQuestions(
					QUESTION_BANK,
					state.attempts,
					rng,
				).map((question) => ({
					id: question.id,
					topic: question.topic,
					prompt: question.prompt,
					options: shuffle([question.correct, ...question.distractors], rng),
				}));

				set({ quiz: { questions, position: 0, answers: [] } });
				state.resetView();
				postQuestion(questions, 0);
			},

			answerQuestion: (option) => {
				const { quiz } = get();
				if (!quiz || quiz.answers.length > quiz.position) return;
				const presented = quiz.questions[quiz.position];
				const question = presented && QUESTIONS_BY_ID.get(presented.id);
				if (!presented || !question || !presented.options.includes(option)) {
					return;
				}

				const answer: AnswerRecord = {
					questionId: question.id,
					topic: question.topic,
					chosen: option,
					correct: option === question.correct,
				};
				set((state) => ({
					quiz: { ...quiz, answers: [...quiz.answers, answer] },
					thread: state.thread.map((item) =>
						item.kind === "quiz-question" &&
						item.question === presented &&
						item.chosen === null
							? { ...item, chosen: option }
							: item,
					),
				}));
				// With the answer in, it is safe to show what the question was about.
				get().highlight(question.bodies);
			},

			advanceQuiz: () => {
				const { quiz } = get();
				if (!quiz || quiz.answers.length <= quiz.position) return;
				get().resetView();

				const next = quiz.position + 1;
				if (next < quiz.questions.length) {
					set({ quiz: { ...quiz, position: next } });
					postQuestion(quiz.questions, next);
					return;
				}

				get().recordAttempt({
					completedAt: now().toISOString(),
					answers: quiz.answers,
				});
				set({ quiz: null });
				get().postItem({
					kind: "quiz-results",
					attemptIndex: get().attempts.length - 1,
				});
			},
		};
	};

export const selectQuizActive = (state: Store) => state.quiz !== null;
