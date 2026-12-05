import { useStore } from "../store/index.ts";
import { selectPane } from "../store/quizSlice.ts";
import { ChatPane } from "./chat/ChatPane.tsx";
import { QuizPane } from "./quiz/QuizPane.tsx";
import { ResultsPane } from "./quiz/ResultsPane.tsx";

/**
 * The right-hand pane shows one of three views. A quiz replaces the lesson
 * entirely while it runs, so that the lesson text cannot be consulted.
 */
export function RightPane() {
	const pane = useStore(selectPane);
	switch (pane) {
		case "lesson":
			return <ChatPane />;
		case "quiz":
			return <QuizPane />;
		case "results":
			return <ResultsPane />;
	}
}
