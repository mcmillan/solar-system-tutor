import { formatDistance } from "@solar-system-tutor/shared";
import { type Camera, type Size, toScreen } from "../../utils/viz/camera.ts";
import { DISTANCE_SCALE } from "../../utils/viz/layout.ts";

/** Tick positions, in millions of kilometres from the Sun. */
const TICKS = [0, 1000, 2000, 3000, 4000];
const AXIS_END = 4650;

/** A ruler in kilometres for the distance view. Fades out elsewhere. */
export function DistanceAxis({
	visible,
	camera,
	size,
}: {
	visible: boolean;
	camera: Camera;
	size: Size;
}) {
	const at = (millionKm: number) =>
		toScreen(camera, size, millionKm * DISTANCE_SCALE, 0);
	const origin = at(0);

	return (
		<g
			className="pointer-events-none transition-opacity duration-500"
			opacity={visible ? 1 : 0}
		>
			<line
				x1={origin.x}
				x2={at(AXIS_END).x}
				y1={origin.y}
				y2={origin.y}
				className="stroke-slate-700"
			/>
			{TICKS.map((millionKm) => {
				const { x } = at(millionKm);
				return (
					<g key={millionKm}>
						<line
							x1={x}
							x2={x}
							y1={origin.y + 62}
							y2={origin.y + 70}
							className="stroke-slate-600"
						/>
						<text
							x={x}
							y={origin.y + 86}
							textAnchor="middle"
							className="fill-slate-400 text-[11px]"
						>
							{millionKm === 0 ? "0 km" : formatDistance(millionKm)}
						</text>
					</g>
				);
			})}
		</g>
	);
}
