import { useStore } from "../../store/index.ts";
import { PaneFooter, PaneHeader, PRIMARY_BUTTON } from "../PaneChrome.tsx";
import { QuizQuestion } from "./QuizQuestion.tsx";

/**
 * The right pane while a quiz runs: one question at a time and nothing else,
 * so the lesson cannot be consulted.
 */
export function QuizPane() {
	const quiz = useStore((s) => s.quiz);
	const advanceQuiz = useStore((s) => s.advanceQuiz);
	const leaveQuiz = useStore((s) => s.leaveQuiz);
	if (!quiz) return null;

	const { questions, position, answers } = quiz;
	const question = questions[position];
	if (!question) return null;
	const number = position + 1;
	const total = questions.length;
	const answered = answers.length > position;

	return (
		<div className="flex h-full flex-col bg-slate-950">
			<PaneHeader
				title="Quiz"
				aside={
					<button
						type="button"
						onClick={leaveQuiz}
						className="rounded px-1.5 py-0.5 text-slate-500 text-xs transition-colors hover:text-slate-300"
					>
						Leave quiz
					</button>
				}
			>
				<div className="flex items-center gap-3">
					<div
						role="progressbar"
						aria-label="Quiz progress"
						aria-valuemin={1}
						aria-valuemax={total}
						aria-valuenow={number}
						aria-valuetext={`Question ${number} of ${total}`}
						className="h-1 w-24 overflow-hidden rounded-full bg-slate-800"
					>
						<div
							className="h-full rounded-full bg-amber-300 transition-[width] duration-500"
							style={{ width: `${(number / total) * 100}%` }}
						/>
					</div>
					<span className="text-slate-400 text-xs">
						Question {number} of {total}
					</span>
				</div>
			</PaneHeader>

			<div className="min-h-0 flex-1 overflow-y-auto px-4 py-6">
				{/* Keyed so that each question animates in afresh. */}
				<QuizQuestion
					key={question.id}
					question={question}
					chosen={answers[position]?.chosen ?? null}
				/>
			</div>

			<PaneFooter>
				<button
					type="button"
					onClick={advanceQuiz}
					disabled={!answered}
					className={PRIMARY_BUTTON}
				>
					{number < total ? "Next question" : "See your results"}
				</button>
			</PaneFooter>
		</div>
	);
}
