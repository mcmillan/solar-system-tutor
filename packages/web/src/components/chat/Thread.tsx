import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion.ts";
import { useStickToBottom } from "../../hooks/useStickToBottom.ts";
import { useStore } from "../../store/index.ts";
import type { ThreadItem } from "../../store/sessionSlice.ts";
import { QuizQuestionCard } from "../quiz/QuizQuestionCard.tsx";
import { QuizResultsCard } from "../quiz/QuizResultsCard.tsx";
import { LessonMessage } from "./LessonMessage.tsx";
import { TutorMessage } from "./TutorMessage.tsx";
import { UserMessage } from "./UserMessage.tsx";

/** The scrolling conversation: lesson steps, questions and replies. */
export function Thread() {
	const thread = useStore((s) => s.thread);
	// Changes as items are added, as a reply streams in, and as a quiz card
	// reveals its answer.
	const lastItem = thread.at(-1);
	const growth =
		lastItem?.kind === "tutor"
			? lastItem.text.length
			: lastItem?.kind === "quiz-question" && lastItem.chosen
				? 1
				: 0;
	const trigger = `${thread.length}:${growth}`;
	const reducedMotion = usePrefersReducedMotion();
	const ref = useStickToBottom<HTMLDivElement>(trigger, {
		smooth: !reducedMotion,
		// A results card is tall: show its score rather than its last line.
		showLastFromTop: lastItem?.kind === "quiz-results",
	});

	return (
		<div
			ref={ref}
			role="log"
			aria-label="Conversation"
			className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4"
		>
			{thread.map((item) => (
				<ThreadEntry key={item.id} item={item} />
			))}
		</div>
	);
}

function ThreadEntry({ item }: { item: ThreadItem }) {
	switch (item.kind) {
		case "lesson":
			return <LessonMessage stepId={item.stepId} />;
		case "user":
			return <UserMessage text={item.text} />;
		case "tutor":
			return <TutorMessage text={item.text} status={item.status} />;
		case "quiz-question":
			return <QuizQuestionCard item={item} />;
		case "quiz-results":
			return <QuizResultsCard attemptIndex={item.attemptIndex} />;
	}
}
