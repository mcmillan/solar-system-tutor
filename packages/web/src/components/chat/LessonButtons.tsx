import { useStore } from "../../store/index.ts";
import { PRIMARY_BUTTON } from "../PaneChrome.tsx";

/** Moves the lesson on to its next step. */
export function ContinueButton() {
	const continueLesson = useStore((s) => s.continueLesson);
	// Moving on mid-answer would change the diagram under the tutor.
	const asking = useStore((s) => s.asking);
	return (
		<button
			type="button"
			onClick={continueLesson}
			disabled={asking}
			className={PRIMARY_BUTTON}
		>
			Continue
		</button>
	);
}

/**
 * Starts the quiz. Offered once the lesson is finished, with a way back to
 * the latest results for a learner who has taken it before.
 */
export function QuizButton() {
	const startQuiz = useStore((s) => s.startQuiz);
	const openResults = useStore((s) => s.openResults);
	const asking = useStore((s) => s.asking);
	const hasAttempt = useStore((s) => s.attempts.length > 0);
	return (
		<div className="space-y-2">
			<button
				type="button"
				onClick={startQuiz}
				disabled={asking}
				className={PRIMARY_BUTTON}
			>
				{hasAttempt ? "Retake the quiz" : "Take the quiz"}
			</button>
			{hasAttempt && (
				<button
					type="button"
					onClick={openResults}
					disabled={asking}
					className="block w-full rounded text-center text-slate-400 text-xs underline decoration-slate-700 underline-offset-2 transition-colors enabled:hover:text-white disabled:opacity-50"
				>
					See your latest results
				</button>
			)}
		</div>
	);
}
