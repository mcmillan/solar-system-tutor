import { LESSON_STEPS } from "../../content/lessonSteps.ts";
import { useStore } from "../../store/index.ts";
import { RichText } from "./RichText.tsx";

/** A scripted lesson step, shown as a message from the tutor. */
export function LessonMessage({ stepId }: { stepId: string }) {
	const replayStep = useStore((s) => s.replayStep);
	const index = LESSON_STEPS.findIndex((step) => step.id === stepId);
	const step = LESSON_STEPS[index];
	if (!step) return null;

	return (
		<article className="animate-fade-in rounded-xl rounded-tl-sm border border-slate-800 bg-slate-900 p-4">
			<header className="mb-2 flex items-baseline justify-between gap-3">
				<h2 className="font-semibold text-white">{step.title}</h2>
				<span className="shrink-0 text-slate-500 text-xs">
					{index + 1} of {LESSON_STEPS.length}
				</span>
			</header>
			<div className="text-slate-300 text-sm leading-relaxed">
				<RichText text={step.text} />
			</div>
			<button
				type="button"
				onClick={() => replayStep(step.id)}
				className="mt-3 rounded text-amber-300 text-xs hover:text-amber-200 hover:underline"
			>
				Show this on the left
			</button>
		</article>
	);
}
