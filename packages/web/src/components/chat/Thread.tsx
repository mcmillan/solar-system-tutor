import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion.ts";
import { useStickToBottom } from "../../hooks/useStickToBottom.ts";
import { useStore } from "../../store/index.ts";
import type { ThreadItem } from "../../store/sessionSlice.ts";
import { LessonMessage } from "./LessonMessage.tsx";
import { NoticeMessage } from "./NoticeMessage.tsx";
import { UserMessage } from "./UserMessage.tsx";

/** The scrolling conversation: lesson steps, questions and replies. */
export function Thread() {
	const thread = useStore((s) => s.thread);
	const reducedMotion = usePrefersReducedMotion();
	const ref = useStickToBottom<HTMLDivElement>(thread.length, !reducedMotion);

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
		case "notice":
			return <NoticeMessage text={item.text} />;
	}
}
