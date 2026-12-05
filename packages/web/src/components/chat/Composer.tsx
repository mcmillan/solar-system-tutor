import { MAX_QUESTION_LENGTH } from "@solar-system-tutor/shared";
import { type FormEvent, useState } from "react";
import { useStore } from "../../store/index.ts";

/** Where the learner types a question of their own. */
export function Composer() {
	const askQuestion = useStore((s) => s.askQuestion);
	const asking = useStore((s) => s.asking);
	const [draft, setDraft] = useState("");
	const canSend = draft.trim().length > 0 && !asking;

	const onSubmit = (event: FormEvent) => {
		event.preventDefault();
		if (!canSend) return;
		askQuestion(draft);
		setDraft("");
	};

	return (
		<form onSubmit={onSubmit} className="flex gap-2">
			<input
				type="text"
				value={draft}
				onChange={(event) => setDraft(event.target.value)}
				aria-label="Ask the tutor a question"
				placeholder="Ask about the solar system…"
				maxLength={MAX_QUESTION_LENGTH}
				autoComplete="off"
				className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm placeholder:text-slate-400 focus:border-amber-300 focus:outline-none"
			/>
			<button
				type="submit"
				disabled={!canSend}
				className="rounded-lg border border-slate-700 px-4 py-2 font-medium text-sm transition-colors enabled:hover:bg-slate-800 disabled:text-slate-600"
			>
				Ask
			</button>
		</form>
	);
}
