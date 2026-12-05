import { useElementSize } from "../../hooks/useElementSize.ts";
import { useStore } from "../../store/index.ts";
import { selectQuizActive } from "../../store/quizSlice.ts";
import { InfoCard } from "./InfoCard.tsx";
import { ScaleCaption } from "./ScaleCaption.tsx";
import { SceneCanvas } from "./SceneCanvas.tsx";
import { Starfield } from "./Starfield.tsx";
import { Toolbar } from "./Toolbar.tsx";

/** The left pane: the scene with its controls laid over it. */
export function SolarSystem() {
	const [ref, size] = useElementSize<HTMLDivElement>();
	// During a quiz the diagram is locked, so answers cannot be looked up.
	const quizActive = useStore(selectQuizActive);

	return (
		<div ref={ref} className="relative h-full w-full overflow-hidden">
			<Starfield />
			{size && size.width > 0 && size.height > 0 && <SceneCanvas size={size} />}
			{quizActive ? (
				<p className="pointer-events-none absolute bottom-3 left-3 text-slate-400 text-xs">
					The diagram is paused during the quiz.
				</p>
			) : (
				<>
					<Toolbar />
					<ScaleCaption />
					<InfoCard />
				</>
			)}
		</div>
	);
}
