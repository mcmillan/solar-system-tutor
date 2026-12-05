import { Composer } from "./Composer.tsx";
import { LessonControls } from "./LessonControls.tsx";
import { LessonProgress } from "./LessonProgress.tsx";
import { SuggestionChips } from "./SuggestionChips.tsx";
import { Thread } from "./Thread.tsx";

/** The right pane: the lesson conversation and its controls. */
export function ChatPane() {
	return (
		<div className="flex h-full flex-col bg-slate-950">
			<header className="flex items-center justify-between gap-4 border-slate-800 border-b px-4 py-3">
				<h1 className="font-semibold">Solar System Tutor</h1>
				<LessonProgress />
			</header>
			<Thread />
			<footer className="space-y-3 border-slate-800 border-t px-4 py-3">
				<SuggestionChips />
				<LessonControls />
				<Composer />
			</footer>
		</div>
	);
}
