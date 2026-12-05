import { useStore } from "../../store/index.ts";
import { selectLessonComplete } from "../../store/sessionSlice.ts";
import { PaneFooter, PaneHeader } from "../PaneChrome.tsx";
import { Composer } from "./Composer.tsx";
import { ContinueButton, QuizButton } from "./LessonButtons.tsx";
import { LessonProgress } from "./LessonProgress.tsx";
import { ResetButton } from "./ResetButton.tsx";
import { SuggestionChips } from "./SuggestionChips.tsx";
import { Thread } from "./Thread.tsx";

/** The right pane during the lesson: the conversation and its controls. */
export function ChatPane({ focusTitle }: { focusTitle: boolean }) {
	const lessonComplete = useStore(selectLessonComplete);

	return (
		<div className="flex h-full flex-col bg-slate-950">
			<PaneHeader
				title="Solar System Tutor"
				aside={<ResetButton />}
				focusOnMount={focusTitle}
			>
				<LessonProgress />
			</PaneHeader>
			<Thread />
			<PaneFooter>
				{lessonComplete ? (
					// With the lesson done, the learner can ask anything or be quizzed.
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
			</PaneFooter>
		</div>
	);
}
