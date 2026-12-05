import { useStore } from "../../store/index.ts";
import { selectLessonComplete } from "../../store/sessionSlice.ts";
import { Composer } from "./Composer.tsx";
import { ContinueButton, QuizButton } from "./LessonButtons.tsx";
import { LessonProgress } from "./LessonProgress.tsx";
import { SuggestionChips } from "./SuggestionChips.tsx";
import { Thread } from "./Thread.tsx";

/** The right pane: the lesson conversation and its controls. */
export function ChatPane() {
	const lessonComplete = useStore(selectLessonComplete);

	return (
		<div className="flex h-full flex-col bg-slate-950">
			<header className="flex items-center justify-between gap-4 border-slate-800 border-b px-4 py-3">
				<h1 className="font-semibold">Solar System Tutor</h1>
				<LessonProgress />
			</header>
			<Thread />
			<footer className="space-y-3 border-slate-800 border-t px-4 py-3">
				{lessonComplete ? (
					// With the lesson done, the learner can ask anything.
					<>
						<SuggestionChips quiet={false} />
						<Composer />
						<QuizButton />
					</>
				) : (
					// During the lesson, Continue is the one obvious thing to do.
					<>
						<ContinueButton />
						<SuggestionChips quiet />
					</>
				)}
			</footer>
		</div>
	);
}
