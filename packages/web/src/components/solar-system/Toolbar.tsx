import {
	INITIAL_VIEW_STATE,
	SORT_KEYS,
	type SortKey,
	VIEW_MODES,
	type ViewMode,
} from "@inkling-exercise/shared";
import { useStore } from "../../store/index.ts";

const MODE_LABELS: Record<ViewMode, string> = {
	orbit: "Orbits",
	sizes: "Sizes",
	distance: "Distances",
};

const SORT_LABELS: Record<SortKey, string> = {
	distance: "Distance from the Sun",
	size: "Size, largest first",
	mass: "Mass, heaviest first",
	moons: "Moons, most first",
	temperature: "Temperature, hottest first",
};

const CAPTIONS: Record<ViewMode, string> = {
	orbit: "Stylised view: neither sizes nor distances are to scale.",
	sizes: "Sizes are to scale. Distances are not.",
	distance: "Distances are to scale. Sizes are not.",
};

/** Manual controls for the view, laid over the top of the scene. */
export function Toolbar() {
	const mode = useStore((s) => s.view.mode);
	const sortBy = useStore((s) => s.view.sortBy);
	const isDefault = useStore(
		(s) => s.view === INITIAL_VIEW_STATE && s.manualCamera === null,
	);
	const dispatchView = useStore((s) => s.dispatchView);

	return (
		<div className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-center gap-2 p-3">
			<fieldset className="pointer-events-auto flex rounded-lg border border-slate-700 bg-slate-900/80 p-0.5 backdrop-blur">
				<legend className="sr-only">View</legend>
				{VIEW_MODES.map((option) => (
					<button
						key={option}
						type="button"
						aria-pressed={mode === option}
						onClick={() => dispatchView({ type: "set_view", mode: option })}
						className={`rounded-md px-3 py-1 text-sm transition-colors ${
							mode === option
								? "bg-amber-300 font-medium text-slate-950"
								: "text-slate-300 hover:bg-slate-800 hover:text-white"
						}`}
					>
						{MODE_LABELS[option]}
					</button>
				))}
			</fieldset>

			{mode === "sizes" && (
				<label className="pointer-events-auto flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/80 py-1 pr-1 pl-3 text-slate-400 text-sm backdrop-blur">
					Order by
					<select
						value={sortBy}
						onChange={(event) =>
							dispatchView({
								type: "set_view",
								mode: "sizes",
								sortBy: event.target.value as SortKey,
							})
						}
						className="rounded-md bg-slate-800 px-2 py-0.5 text-slate-100"
					>
						{SORT_KEYS.map((key) => (
							<option key={key} value={key}>
								{SORT_LABELS[key]}
							</option>
						))}
					</select>
				</label>
			)}

			{!isDefault && (
				<button
					type="button"
					onClick={() => dispatchView({ type: "reset_view" })}
					className="pointer-events-auto rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1 text-slate-300 text-sm backdrop-blur hover:bg-slate-800 hover:text-white"
				>
					Reset view
				</button>
			)}
		</div>
	);
}

/** States plainly what is and is not to scale in the current view. */
export function ScaleCaption() {
	const mode = useStore((s) => s.view.mode);
	return (
		<p className="pointer-events-none absolute bottom-3 left-3 max-w-[60%] text-slate-500 text-xs">
			{CAPTIONS[mode]} Drag to pan, scroll to zoom, select a body to focus on
			it.
		</p>
	);
}
