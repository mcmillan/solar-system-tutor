import { BODY_IDS, type BodyId } from "@solar-system-tutor/shared";
import { memo } from "react";
import { BANDS } from "../../content/appearance.ts";

/** Gradients shared by every body: one set of colour bands each, plus shading. */
export const SceneDefs = memo(function SceneDefs() {
	return (
		<defs>
			{BODY_IDS.map((id) => (
				<BandGradient key={id} id={id} />
			))}
			<radialGradient id="shade" cx="0.35" cy="0.3" r="0.8">
				<stop offset="0" stopColor="white" stopOpacity="0.18" />
				<stop offset="0.45" stopColor="black" stopOpacity="0" />
				<stop offset="1" stopColor="black" stopOpacity="0.6" />
			</radialGradient>
		</defs>
	);
});

function BandGradient({ id }: { id: BodyId }) {
	const colours = BANDS[id];
	const stops = colours.map((colour, index) => (
		<stop
			// biome-ignore lint/suspicious/noArrayIndexKey: the bands are a fixed list, and colours can repeat
			key={index}
			offset={index / (colours.length - 1)}
			stopColor={colour}
		/>
	));
	return id === "sun" ? (
		<radialGradient id={`band-${id}`}>{stops}</radialGradient>
	) : (
		<linearGradient id={`band-${id}`} x1="0" y1="0" x2="0" y2="1">
			{stops}
		</linearGradient>
	);
}
