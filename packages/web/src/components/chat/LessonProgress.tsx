import { LESSON_STEPS } from "../../content/lessonSteps.ts";
import { useStore } from "../../store/index.ts";

/** How far through the lesson the learner is. */
export function LessonProgress() {
	const stepIndex = useStore((s) => s.stepIndex);
	const total = LESSON_STEPS.length;
	const current = stepIndex + 1;

	return (
		<div className="flex shrink-0 items-center gap-3 whitespace-nowrap">
			<div
				role="progressbar"
				aria-label="Lesson progress"
				aria-valuemin={1}
				aria-valuemax={total}
				aria-valuenow={current}
				aria-valuetext={`Step ${current} of ${total}`}
				className="hidden h-1 w-24 overflow-hidden rounded-full bg-slate-800 sm:block"
			>
				<div
					className="h-full rounded-full bg-amber-300 transition-[width] duration-500"
					style={{ width: `${(current / total) * 100}%` }}
				/>
			</div>
			<span className="text-slate-400 text-xs">
				Step {current} of {total}
			</span>
		</div>
	);
}
