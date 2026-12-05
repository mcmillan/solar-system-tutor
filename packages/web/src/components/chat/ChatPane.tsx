import { useStore } from "../../store/index.ts";
import { selectLessonComplete } from "../../store/sessionSlice.ts";
import { Composer } from "./Composer.tsx";
import { ContinueButton, QuizButton } from "./LessonButtons.tsx";
import { LessonProgress } from "./LessonProgress.tsx";
import { ResetButton } from "./ResetButton.tsx";
import { SuggestionChips } from "./SuggestionChips.tsx";
import { Thread } from "./Thread.tsx";

/** The right pane: the lesson conversation and its controls. */
export function ChatPane() {
	return (
		<div className="flex h-full flex-col bg-slate-950">
			<header className="flex items-center justify-between gap-4 border-slate-800 border-b px-4 py-3">
				<div className="flex items-baseline gap-3">
					<h1 className="font-semibold">Solar System Tutor</h1>
					<ResetButton />
				</div>
				<LessonProgress />
			</header>
			<Thread />
			<footer className="space-y-3 border-slate-800 border-t px-4 py-3">
				<FooterControls />
			</footer>
		</div>
	);
}

/** What the learner can do next, which depends on where they are. */
function FooterControls() {
	const lessonComplete = useStore(selectLessonComplete);
	const quiz = useStore((s) => s.quiz);

	if (quiz) {
		// The quiz is answered on its cards; the tutor waits until it is over.
		return (
			<p className="py-1 text-center text-slate-400 text-sm">
				Quiz in progress: question {quiz.position + 1} of{" "}
				{quiz.questions.length}. You can ask the tutor again when it ends.
			</p>
		);
	}

	if (!lessonComplete) {
		// During the lesson, Continue is the one obvious thing to do.
		return (
			<>
				<ContinueButton />
				<SuggestionChips quiet />
			</>
		);
	}

	// With the lesson done, the learner can ask anything or take the quiz.
	return (
		<>
			<SuggestionChips quiet={false} />
			<Composer />
			<QuizButton />
		</>
	);
}
