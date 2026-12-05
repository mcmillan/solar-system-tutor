import { LESSON_STEPS } from "../../content/lessonSteps.ts";
import { useStore } from "../../store/index.ts";

/** Questions the learner might ask about the current lesson step. */
export function SuggestionChips() {
	const stepIndex = useStore((s) => s.stepIndex);
	const askQuestion = useStore((s) => s.askQuestion);
	const suggestions = LESSON_STEPS[stepIndex]?.suggestions ?? [];
	if (suggestions.length === 0) return null;

	return (
		<ul aria-label="Suggested questions" className="flex flex-wrap gap-2">
			{suggestions.map((suggestion) => (
				<li key={suggestion}>
					<button
						type="button"
						onClick={() => askQuestion(suggestion)}
						className="rounded-full border border-slate-700 px-3 py-1 text-left text-slate-300 text-xs transition-colors hover:border-amber-300/60 hover:text-white"
					>
						{suggestion}
					</button>
				</li>
			))}
		</ul>
	);
}
