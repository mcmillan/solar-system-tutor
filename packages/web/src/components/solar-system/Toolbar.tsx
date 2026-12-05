import {
	INITIAL_VIEW_STATE,
	SORT_KEYS,
	type SortKey,
	VIEW_MODES,
} from "@solar-system-tutor/shared";
import { MODE_LABELS, SORT_LABELS } from "../../content/viewLabels.ts";
import { useStore } from "../../store/index.ts";

const CONTROL =
	"pointer-events-auto rounded-lg border border-slate-700 bg-slate-900/80 backdrop-blur";

/** Manual controls for the view, laid over the top of the scene. */
export function Toolbar() {
	const mode = useStore((s) => s.view.mode);
	const sortBy = useStore((s) => s.view.sortBy);
	const isDefault = useStore(
		(s) => s.view === INITIAL_VIEW_STATE && s.manualCamera === null,
	);
	const setMode = useStore((s) => s.setMode);
	const resetView = useStore((s) => s.resetView);

	return (
		<div className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-center gap-2 p-3">
			<fieldset className={`${CONTROL} flex p-0.5`}>
				<legend className="sr-only">View</legend>
				{VIEW_MODES.map((option) => (
					<button
						key={option}
						type="button"
						aria-pressed={mode === option}
						onClick={() => setMode(option)}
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
				<label
					className={`${CONTROL} flex items-center gap-2 py-1 pr-1 pl-3 text-slate-400 text-sm`}
				>
					Order by
					<select
						value={sortBy}
						onChange={(event) =>
							setMode("sizes", event.target.value as SortKey)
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
					onClick={resetView}
					className={`${CONTROL} px-3 py-1 text-slate-300 text-sm hover:bg-slate-800 hover:text-white`}
				>
					Reset view
				</button>
			)}
		</div>
	);
}
