import type { TopicId } from "@solar-system-tutor/shared";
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
	/**
	 * The quiz in progress, or null when none is. While one runs it takes over
	 * the right-hand pane, so the lesson cannot be consulted, and the diagram
	 * is locked.
	 */
	quiz: {
		questions: PresentedQuestion[];
		/** Index of the question currently on screen. */
		position: number;
		/** Answers so far: one per question up to and including `position`. */
		answers: AnswerRecord[];
	} | null;
	/** True while the right-hand pane shows the latest attempt's results. */
	showingResults: boolean;

	/** Starts a quiz tailored to the learner's history. */
	startQuiz: () => void;
	/** Records the answer to the current question and reveals the result. */
	answerQuestion: (option: string) => void;
	/** Moves to the next question, or to the results after the last one. */
	advanceQuiz: () => void;
	/** Abandons the quiz in progress. Nothing about it is recorded. */
	leaveQuiz: () => void;
	/** Shows the latest attempt's results, if there has been an attempt. */
	openResults: () => void;
	/** Returns from the results to the lesson. */
	closeResults: () => void;
};

export const createQuizSlice =
	(rng: Rng, now: () => Date): SliceCreator<QuizSlice> =>
	(set, get) => ({
		quiz: null,
		showingResults: false,

		startQuiz: () => {
			const state = get();
			if (state.quiz || state.asking || !selectLessonComplete(state)) return;

			const questions = selectQuestions(QUESTION_BANK, state.attempts, rng).map(
				(question) => ({
					id: question.id,
					topic: question.topic,
					prompt: question.prompt,
					options: shuffle([question.correct, ...question.distractors], rng),
				}),
			);
			set({
				quiz: { questions, position: 0, answers: [] },
				showingResults: false,
			});
			// A neutral diagram, so that it gives nothing away.
			state.resetView();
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
			set({ quiz: { ...quiz, answers: [...quiz.answers, answer] } });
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
				return;
			}
			get().recordAttempt({
				completedAt: now().toISOString(),
				answers: quiz.answers,
			});
			set({ quiz: null, showingResults: true });
		},

		leaveQuiz: () => {
			if (!get().quiz) return;
			set({ quiz: null });
			get().resetView();
		},

		openResults: () => {
			if (get().attempts.length > 0 && !get().quiz) {
				set({ showingResults: true });
			}
		},

		closeResults: () => set({ showingResults: false }),
	});

export const selectQuizActive = (state: Store) => state.quiz !== null;

/** Which view the right-hand pane shows. */
export const selectPane = (state: Store): "lesson" | "quiz" | "results" =>
	state.quiz ? "quiz" : state.showingResults ? "results" : "lesson";
