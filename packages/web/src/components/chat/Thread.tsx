import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion.ts";
import { useStickToBottom } from "../../hooks/useStickToBottom.ts";
import { useStore } from "../../store/index.ts";
import type { ThreadItem } from "../../store/sessionSlice.ts";
import { LessonMessage } from "./LessonMessage.tsx";
import { TutorMessage } from "./TutorMessage.tsx";
import { UserMessage } from "./UserMessage.tsx";

/** The scrolling conversation: lesson steps, questions and replies. */
export function Thread() {
	const thread = useStore((s) => s.thread);
	// Changes as items are added and as a reply streams in.
	const lastItem = thread.at(-1);
	const trigger = `${thread.length}:${lastItem?.kind === "tutor" ? lastItem.text.length : 0}`;
	const reducedMotion = usePrefersReducedMotion();
	const ref = useStickToBottom<HTMLDivElement>(trigger, !reducedMotion);

	return (
		<div
			ref={ref}
			role="log"
			aria-label="Conversation"
			// `relative` makes this the box that absolutely positioned children
			// (the screen-reader-only labels in messages) are placed in. Without
			// it they are placed in the page, far below the visible thread, and
			// stretch the page so that it scrolls.
			className="relative min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4"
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
	}
}
