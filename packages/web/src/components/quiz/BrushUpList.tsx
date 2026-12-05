import { TOPICS } from "@inkling-exercise/shared";
import { QUESTIONS_BY_ID } from "../../content/questionBank.ts";
import { useStore } from "../../store/index.ts";
import type { AttemptSummary } from "../../utils/quiz/mastery.ts";

/** The topics missed in an attempt, each with a way back to its lesson step. */
export function BrushUpList({
	brushUp,
	canReview,
}: {
	brushUp: AttemptSummary["brushUp"];
	/** False on older results cards, which are a record rather than a prompt. */
	canReview: boolean;
}) {
	const reviewTopic = useStore((s) => s.reviewTopic);

	if (brushUp.length === 0) {
		return (
			<p className="rounded-lg border border-emerald-400/30 bg-emerald-950/30 px-3 py-2 text-emerald-100 text-sm">
				Full marks: nothing to brush up on.
			</p>
		);
	}

	return (
		<section aria-labelledby="brush-up-heading">
			<h3 id="brush-up-heading" className="font-medium text-sm text-white">
				Things to brush up on
			</h3>
			<ul className="mt-2 space-y-3">
				{brushUp.map(({ topic, missed }) => (
					<li key={topic} className="rounded-lg border border-slate-800 p-3">
						<div className="flex items-center justify-between gap-3">
							<span className="font-medium text-slate-200 text-sm">
								{TOPICS[topic].label}
							</span>
							{canReview && (
								<button
									type="button"
									onClick={() => reviewTopic(topic)}
									className="shrink-0 rounded-md border border-slate-700 px-2.5 py-1 text-amber-300 text-xs transition-colors hover:border-amber-300/60"
								>
									Review this
								</button>
							)}
						</div>
						<ul className="mt-2 space-y-1.5 text-xs">
							{missed.map((answer) => {
								const question = QUESTIONS_BY_ID.get(answer.questionId);
								return (
									<li key={answer.questionId} className="text-slate-400">
										{question?.prompt}{" "}
										<span className="text-slate-200">{question?.correct}.</span>
									</li>
								);
							})}
						</ul>
					</li>
				))}
			</ul>
		</section>
	);
}
