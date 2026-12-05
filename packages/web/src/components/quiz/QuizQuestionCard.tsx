import { TOPICS } from "@inkling-exercise/shared";
import { QUESTIONS_BY_ID } from "../../content/questionBank.ts";
import { useStore } from "../../store/index.ts";
import type { ThreadItem } from "../../store/sessionSlice.ts";

type Props = { item: ThreadItem & { kind: "quiz-question" } };

/** One quiz question. Reveals the answer as soon as the learner chooses. */
export function QuizQuestionCard({ item }: Props) {
	const { question, number, total, chosen } = item;
	const answerQuestion = useStore((s) => s.answerQuestion);
	const advanceQuiz = useStore((s) => s.advanceQuiz);
	// Only the newest card of a running quiz can still be acted on.
	const isCurrent = useStore(
		(s) => s.quiz !== null && s.thread.at(-1)?.id === item.id,
	);

	const details = QUESTIONS_BY_ID.get(question.id);
	const answered = chosen !== null;
	const wasCorrect = answered && chosen === details?.correct;

	return (
		<article className="animate-fade-in rounded-xl border border-amber-300/30 bg-slate-900 p-4">
			<p className="text-amber-300 text-xs">
				Question {number} of {total}
				<span className="text-slate-500">
					{" "}
					· {TOPICS[question.topic].label}
				</span>
			</p>
			<h2 className="mt-1 font-semibold text-white">{question.prompt}</h2>

			<ul className="mt-3 space-y-2">
				{question.options.map((option) => (
					<li key={option}>
						<OptionButton
							option={option}
							state={optionState(option, chosen, details?.correct)}
							disabled={answered || !isCurrent}
							onChoose={() => answerQuestion(option)}
						/>
					</li>
				))}
			</ul>

			{answered && (
				<div role="status" className="mt-3 animate-fade-in text-sm">
					<p
						className={`font-medium ${wasCorrect ? "text-emerald-300" : "text-rose-300"}`}
					>
						{wasCorrect ? "Correct." : "Not quite."}
					</p>
					<p className="mt-1 text-slate-300">{details?.explanation}</p>
				</div>
			)}

			{answered && isCurrent && (
				<button
					type="button"
					onClick={advanceQuiz}
					className="mt-4 w-full rounded-lg bg-amber-300 px-4 py-2 font-medium text-slate-950 text-sm transition-colors hover:bg-amber-200"
				>
					{number < total ? "Next question" : "See your results"}
				</button>
			)}
		</article>
	);
}

type OptionState = "idle" | "correct" | "wrong" | "other";

function optionState(
	option: string,
	chosen: string | null,
	correct: string | undefined,
): OptionState {
	if (chosen === null) return "idle";
	if (option === correct) return "correct";
	return option === chosen ? "wrong" : "other";
}

const OPTION_STYLES: Record<OptionState, string> = {
	idle: "border-slate-700 text-slate-200 enabled:hover:border-amber-300/60 enabled:hover:bg-slate-800",
	correct: "border-emerald-400/70 bg-emerald-950/40 text-emerald-100",
	wrong: "border-rose-400/70 bg-rose-950/40 text-rose-100",
	other: "border-slate-800 text-slate-500",
};

function OptionButton({
	option,
	state,
	disabled,
	onChoose,
}: {
	option: string;
	state: OptionState;
	disabled: boolean;
	onChoose: () => void;
}) {
	return (
		<button
			type="button"
			disabled={disabled}
			onClick={onChoose}
			className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left text-sm transition-colors ${OPTION_STYLES[state]}`}
		>
			<span>{option}</span>
			{/* Said in words as well as colour. */}
			{state === "correct" && (
				<span className="shrink-0 text-emerald-300 text-xs">
					✓ Correct answer
				</span>
			)}
			{state === "wrong" && (
				<span className="shrink-0 text-rose-300 text-xs">✗ Your answer</span>
			)}
		</button>
	);
}
