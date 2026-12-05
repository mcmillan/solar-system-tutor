import { TOPICS, type TopicId } from "@solar-system-tutor/shared";
import { useStore } from "../../store/index.ts";
import {
	type AttemptSummary,
	focusTopics,
	summariseAttempt,
} from "../../utils/quiz/mastery.ts";
import {
	PaneFooter,
	PaneHeader,
	PRIMARY_BUTTON,
	SECONDARY_BUTTON,
} from "../PaneChrome.tsx";
import { BrushUpList } from "./BrushUpList.tsx";
import { ScoreTrend } from "./ScoreTrend.tsx";
import { TopicMasteryList } from "./TopicMasteryList.tsx";

/**
 * The right pane after a quiz: the latest attempt's score, how it compares
 * with earlier attempts, and what to brush up on.
 */
export function ResultsPane({ focusTitle }: { focusTitle: boolean }) {
	const attempts = useStore((s) => s.attempts);
	const startQuiz = useStore((s) => s.startQuiz);
	const closeResults = useStore((s) => s.closeResults);
	if (attempts.length === 0) return null;
	const summary = summariseAttempt(attempts, attempts.length - 1);

	return (
		<div className="flex h-full flex-col bg-slate-950">
			<PaneHeader title="Your results" focusOnMount={focusTitle}>
				<span className="shrink-0 whitespace-nowrap text-slate-400 text-xs">
					Attempt {summary.number}
				</span>
			</PaneHeader>

			<div className="relative min-h-0 flex-1 animate-fade-in space-y-5 overflow-y-auto px-4 py-5">
				<section aria-label="Score">
					<p className="font-semibold text-4xl text-white tabular-nums">
						{summary.score}
						<span className="text-slate-400"> / {summary.total}</span>
					</p>
					<Comparison summary={summary} />
				</section>

				{summary.scores.length > 1 && (
					<ScoreTrend scores={summary.scores} total={summary.total} />
				)}
				<TopicMasteryList topics={summary.topics} />
				<BrushUpList brushUp={summary.brushUp} />
				<NextQuizNote focus={focusTopics(attempts)} />
			</div>

			<PaneFooter>
				<button type="button" onClick={startQuiz} className={PRIMARY_BUTTON}>
					Retake the quiz
				</button>
				<button
					type="button"
					onClick={closeResults}
					className={SECONDARY_BUTTON}
				>
					Back to the lesson
				</button>
			</PaneFooter>
		</div>
	);
}

/** How this attempt compares with the one before, in a sentence. */
function Comparison({ summary }: { summary: AttemptSummary }) {
	const { score, previousScore, total, recovered } = summary;
	if (previousScore === null) {
		return (
			<p className="mt-1 text-slate-400 text-sm">
				Your first attempt. This is the baseline for later ones.
			</p>
		);
	}
	const change =
		score > previousScore ? (
			<span className="text-emerald-300">
				▲ Up from {previousScore} / {total} last time.
			</span>
		) : score < previousScore ? (
			<span className="text-rose-300">
				▼ Down from {previousScore} / {total} last time.
			</span>
		) : (
			<span className="text-slate-400">The same score as last time.</span>
		);
	return (
		<p className="mt-1 text-sm">
			{change}
			{recovered > 0 && (
				<span className="text-slate-300">
					{" "}
					You got {recovered} {recovered === 1 ? "question" : "questions"} right
					that you had missed before.
				</span>
			)}
		</p>
	);
}

/** Tells the learner what a retake will concentrate on, and why. */
function NextQuizNote({ focus }: { focus: TopicId[] }) {
	if (focus.length === 0) {
		return (
			<p className="text-slate-400 text-xs">
				You are at full marks on every topic, so a retake will ask one new
				question on each.
			</p>
		);
	}
	return (
		<div className="text-slate-400 text-xs">
			<p>A retake will ask more about your weakest topics:</p>
			<ul className="mt-1.5 flex flex-wrap gap-1.5">
				{focus.map((topic) => (
					<li
						key={topic}
						className="rounded-full border border-amber-300/40 px-2 py-0.5 text-amber-200"
					>
						{TOPICS[topic].label}
					</li>
				))}
			</ul>
		</div>
	);
}
