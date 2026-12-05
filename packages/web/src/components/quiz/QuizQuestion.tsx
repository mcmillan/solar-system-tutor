import { TOPICS } from "@solar-system-tutor/shared";
import { useEffect, useRef } from "react";
import { QUESTIONS_BY_ID } from "../../content/questionBank.ts";
import { useStore } from "../../store/index.ts";
import type { PresentedQuestion } from "../../store/quizSlice.ts";

/**
 * One quiz question and its options. Reveals the right answer and an
 * explanation as soon as the learner chooses.
 */
export function QuizQuestion({
	question,
	chosen,
	focusOnMount,
}: {
	question: PresentedQuestion;
	focusOnMount: boolean;
	/** The option the learner chose, or null until they answer. */
	chosen: string | null;
}) {
	const answerQuestion = useStore((s) => s.answerQuestion);
	const details = QUESTIONS_BY_ID.get(question.id);
	const answered = chosen !== null;
	const wasCorrect = answered && chosen === details?.correct;

	// Each question is a fresh mount. From the second one on, start keyboard
	// and screen-reader users at the question itself; the first is reached
	// from the pane's title, which takes focus when the quiz opens.
	const heading = useRef<HTMLHeadingElement>(null);
	useEffect(() => {
		if (focusOnMount) heading.current?.focus();
	}, [focusOnMount]);

	return (
		<article className="animate-fade-in">
			<p className="text-slate-400 text-xs">{TOPICS[question.topic].label}</p>
			<h2
				ref={heading}
				tabIndex={-1}
				className="mt-1 font-semibold text-lg text-white outline-none"
			>
				{question.prompt}
			</h2>

			<ul className="mt-4 space-y-2">
				{question.options.map((option) => (
					<li key={option}>
						<OptionButton
							option={option}
							state={optionState(option, chosen, details?.correct)}
							disabled={answered}
							onChoose={() => answerQuestion(option)}
						/>
					</li>
				))}
			</ul>

			{answered && (
				<div role="status" className="mt-4 animate-fade-in text-sm">
					<p
						className={`font-medium ${wasCorrect ? "text-emerald-300" : "text-rose-300"}`}
					>
						{wasCorrect ? "Correct." : "Not quite."}
					</p>
					<p className="mt-1 text-slate-300">{details?.explanation}</p>
				</div>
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
			className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors ${OPTION_STYLES[state]}`}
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
