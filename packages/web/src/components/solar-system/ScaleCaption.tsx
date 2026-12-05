import { SCALE_CAPTIONS } from "../../content/viewLabels.ts";
import { useStore } from "../../store/index.ts";

/** States plainly what is and is not to scale in the current view. */
export function ScaleCaption() {
	const mode = useStore((s) => s.view.mode);
	return (
		<p className="pointer-events-none absolute bottom-3 left-3 max-w-[90%] text-slate-400 text-xs sm:max-w-[55%]">
			{SCALE_CAPTIONS[mode]}
			{/* The pointer hints are dropped where space is tight. */}
			<span className="hidden sm:inline">
				{" "}
				Drag to pan, scroll to zoom, select a body to focus on it.
			</span>
		</p>
	);
}
