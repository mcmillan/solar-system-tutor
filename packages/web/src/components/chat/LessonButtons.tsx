import { useStore } from "../../store/index.ts";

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
			className="w-full rounded-lg bg-amber-300 px-4 py-2.5 font-medium text-slate-950 text-sm transition-colors enabled:hover:bg-amber-200 disabled:opacity-50"
		>
			Continue
		</button>
	);
}

/** Starts the quiz. Offered once the lesson is finished. */
export function QuizButton() {
	return (
		<button
			type="button"
			disabled
			className="w-full rounded-lg bg-slate-800 px-4 py-2.5 font-medium text-slate-500 text-sm"
		>
			Take the quiz (arrives in a later milestone)
		</button>
	);
}
