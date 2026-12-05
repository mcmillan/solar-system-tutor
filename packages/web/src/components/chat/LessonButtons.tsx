import { useStore } from "../../store/index.ts";

const PRIMARY =
	"w-full rounded-lg bg-amber-300 px-4 py-2.5 font-medium text-slate-950 text-sm transition-colors enabled:hover:bg-amber-200 disabled:opacity-50";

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
			className={PRIMARY}
		>
			Continue
		</button>
	);
}

/** Starts the quiz. Offered once the lesson is finished. */
export function QuizButton() {
	const startQuiz = useStore((s) => s.startQuiz);
	const asking = useStore((s) => s.asking);
	const hasAttempt = useStore((s) => s.attempts.length > 0);
	return (
		<button
			type="button"
			onClick={startQuiz}
			disabled={asking}
			className={PRIMARY}
		>
			{hasAttempt ? "Retake the quiz" : "Take the quiz"}
		</button>
	);
}
