import {
	BODIES,
	BODY_KIND_LABELS,
	formatDayLength,
	formatDiameter,
	formatDistance,
	formatTemperature,
	formatYearLength,
} from "@solar-system-tutor/shared";
import { useStore } from "../../store/index.ts";

/**
 * Key figures for the focused body. Left out on very narrow screens, where
 * it would cover the diagram.
 */
export function InfoCard() {
	const focus = useStore((s) => s.view.focus);
	if (!focus) return null;
	const body = BODIES[focus];
	const isSun = body.kind === "star";

	const rows: [string, string][] = [
		["Diameter", formatDiameter(body)],
		...(isSun
			? []
			: ([
					["From the Sun", formatDistance(body.distanceMillionKm)],
					["Year", formatYearLength(body.yearLengthDays)],
				] as [string, string][])),
		[
			isSun ? "Rotation" : "Day (one spin)",
			`${formatDayLength(body.dayLengthHours)}${body.retrograde ? ", backwards" : ""}`,
		],
		[
			isSun ? "Surface temperature" : "Mean temperature",
			formatTemperature(body.meanTempC),
		],
		...(isSun ? [] : ([["Moons", String(body.moons)]] as [string, string][])),
	];

	return (
		<aside
			aria-label={`About ${body.name}`}
			className="absolute right-3 bottom-3 hidden w-72 rounded-xl sm:block border border-slate-700 bg-slate-900/85 p-4 text-sm backdrop-blur"
		>
			<h2 className="font-semibold text-base text-white">{body.name}</h2>
			<p className="text-amber-300 text-xs">{BODY_KIND_LABELS[body.kind]}</p>
			<p className="mt-2 text-slate-300">{body.composition}.</p>
			<dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
				{rows.map(([term, value]) => (
					<div key={term} className="contents">
						<dt className="text-slate-400">{term}</dt>
						<dd className="text-right text-slate-200">{value}</dd>
					</div>
				))}
			</dl>
		</aside>
	);
}
