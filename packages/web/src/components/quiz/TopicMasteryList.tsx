import { TOPICS } from "@solar-system-tutor/shared";
import {
	MASTERY_WINDOW,
	type TopicProgress,
} from "../../utils/quiz/mastery.ts";

const percent = (value: number) => Math.round(value * 100);

/** Mastery of each topic as a bar, with the change since the last attempt. */
export function TopicMasteryList({ topics }: { topics: TopicProgress[] }) {
	return (
		<section aria-labelledby="mastery-heading">
			<h3 id="mastery-heading" className="font-medium text-sm text-white">
				Mastery by topic
			</h3>
			<ul className="mt-2 space-y-2">
				{topics.map((progress) => (
					<TopicRow key={progress.topic} progress={progress} />
				))}
			</ul>
			<p className="mt-2 text-slate-400 text-xs">
				Mastery is the share you got right of your last {MASTERY_WINDOW} answers
				on a topic.
			</p>
		</section>
	);
}

function TopicRow({ progress }: { progress: TopicProgress }) {
	const { topic, mastery, previousMastery } = progress;
	const value = mastery === null ? null : percent(mastery);

	return (
		<li className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 text-xs">
			<span className="text-slate-300">{TOPICS[topic].label}</span>
			<span className="text-right text-slate-200 tabular-nums">
				{value === null ? "Not tested" : `${value}%`}{" "}
				<Change mastery={mastery} previous={previousMastery} />
			</span>
			{/* biome-ignore lint/a11y/useSemanticElements: a native <meter> cannot be styled consistently across browsers */}
			<div
				role="meter"
				aria-label={`${TOPICS[topic].label} mastery`}
				aria-valuemin={0}
				aria-valuemax={100}
				aria-valuenow={value ?? 0}
				className="col-span-2 h-1.5 overflow-hidden rounded-full bg-slate-800"
			>
				<div
					className={`h-full rounded-full ${value === 100 ? "bg-emerald-400" : "bg-amber-300"}`}
					style={{ width: `${value ?? 0}%` }}
				/>
			</div>
		</li>
	);
}

/** The change in mastery since the previous attempt, in words and colour. */
function Change({
	mastery,
	previous,
}: {
	mastery: number | null;
	previous: number | null;
}) {
	if (mastery === null || previous === null) return null;
	const delta = percent(mastery) - percent(previous);
	if (delta === 0) return <span className="text-slate-400">no change</span>;
	return delta > 0 ? (
		<span className="text-emerald-300">▲ up {delta} points</span>
	) : (
		<span className="text-rose-300">▼ down {-delta} points</span>
	);
}
