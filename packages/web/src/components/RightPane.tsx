import { useEffect, useRef } from "react";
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
	// Focus the new view's title when the view changes, but not on first
	// load, when focus belongs at the top of the page.
	const mounted = useRef(false);
	useEffect(() => {
		mounted.current = true;
	}, []);
	const focusTitle = mounted.current;

	switch (pane) {
		case "lesson":
			return <ChatPane focusTitle={focusTitle} />;
		case "quiz":
			return <QuizPane focusTitle={focusTitle} />;
		case "results":
			return <ResultsPane focusTitle={focusTitle} />;
	}
}
