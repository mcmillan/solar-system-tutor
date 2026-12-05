import { useElementSize } from "../../hooks/useElementSize.ts";
import { InfoCard } from "./InfoCard.tsx";
import { ScaleCaption } from "./ScaleCaption.tsx";
import { SceneCanvas } from "./SceneCanvas.tsx";
import { Starfield } from "./Starfield.tsx";
import { Toolbar } from "./Toolbar.tsx";

/** The left pane: the scene with its controls laid over it. */
export function SolarSystem() {
	const [ref, size] = useElementSize<HTMLDivElement>();

	return (
		<div ref={ref} className="relative h-full w-full overflow-hidden">
			<Starfield />
			{size && size.width > 0 && size.height > 0 && <SceneCanvas size={size} />}
			<Toolbar />
			<ScaleCaption />
			<InfoCard />
		</div>
	);
}
