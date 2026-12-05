import { useStore } from "../../store/index.ts";
import { selectLessonComplete } from "../../store/sessionSlice.ts";

/** The main call to action: move the lesson on, or start the quiz at the end. */
export function LessonControls() {
	const complete = useStore(selectLessonComplete);
	const continueLesson = useStore((s) => s.continueLesson);

	if (complete) {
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

	return (
		<button
			type="button"
			onClick={continueLesson}
			className="w-full rounded-lg bg-amber-300 px-4 py-2.5 font-medium text-slate-950 text-sm transition-colors hover:bg-amber-200"
		>
			Continue
		</button>
	);
}
