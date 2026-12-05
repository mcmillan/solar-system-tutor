import { LESSON_STEPS } from "../../content/lessonSteps.ts";
import { useStore } from "../../store/index.ts";

/**
 * Questions the learner might ask about the current lesson step.
 *
 * During the lesson they are `quiet` text links, so that Continue stays the
 * one obvious thing to press. Afterwards they are shown as chips.
 */
export function SuggestionChips({ quiet }: { quiet: boolean }) {
	const stepIndex = useStore((s) => s.stepIndex);
	const askQuestion = useStore((s) => s.askQuestion);
	const asking = useStore((s) => s.asking);
	const suggestions = LESSON_STEPS[stepIndex]?.suggestions ?? [];
	if (suggestions.length === 0) return null;

	if (quiet) {
		return (
			<div className="flex gap-2 text-xs">
				<span id="suggestions-label" className="shrink-0 text-slate-500">
					Or ask:
				</span>
				<ul aria-labelledby="suggestions-label" className="space-y-1">
					{suggestions.map((suggestion) => (
						<li key={suggestion}>
							<button
								type="button"
								disabled={asking}
								onClick={() => askQuestion(suggestion)}
								className="rounded text-left text-slate-400 underline decoration-slate-700 underline-offset-2 transition-colors enabled:hover:text-white enabled:hover:decoration-slate-400 disabled:opacity-50"
							>
								{suggestion}
							</button>
						</li>
					))}
				</ul>
			</div>
		);
	}

	return (
		<ul aria-label="Suggested questions" className="flex flex-wrap gap-2">
			{suggestions.map((suggestion) => (
				<li key={suggestion}>
					<button
						type="button"
						disabled={asking}
						onClick={() => askQuestion(suggestion)}
						className="rounded-full border border-slate-700 px-3 py-1 text-left text-slate-300 text-xs transition-colors enabled:hover:border-amber-300/60 enabled:hover:text-white disabled:opacity-50"
					>
						{suggestion}
					</button>
				</li>
			))}
		</ul>
	);
}
