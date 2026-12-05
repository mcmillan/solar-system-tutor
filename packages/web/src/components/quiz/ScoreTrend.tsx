/** A small bar chart of the score on each attempt, the latest emphasised. */
export function ScoreTrend({
	scores,
	total,
}: {
	scores: number[];
	total: number;
}) {
	const summary = scores
		.map((score, index) => `attempt ${index + 1}: ${score} of ${total}`)
		.join(", ");

	return (
		<figure>
			<figcaption className="text-slate-400 text-xs">
				Score by attempt
			</figcaption>
			<ol
				aria-label={`Score by attempt: ${summary}`}
				className="mt-2 flex h-20 items-end gap-2"
			>
				{scores.map((score, index) => {
					const latest = index === scores.length - 1;
					return (
						<li
							// biome-ignore lint/suspicious/noArrayIndexKey: attempts are only ever appended
							key={index}
							aria-hidden="true"
							className="flex h-full w-8 flex-col items-center justify-end gap-1"
						>
							<span
								className={`text-xs ${latest ? "font-semibold text-white" : "text-slate-400"}`}
							>
								{score}
							</span>
							<span
								className={`w-full rounded-t ${latest ? "bg-amber-300" : "bg-slate-600"}`}
								// A sliver even for zero, so every attempt is visible.
								style={{ height: `${Math.max((score / total) * 100, 4)}%` }}
							/>
							<span className="text-[10px] text-slate-400">{index + 1}</span>
						</li>
					);
				})}
			</ol>
		</figure>
	);
}
