import { type Camera, type Size, toScreen } from "../../utils/viz/camera.ts";
import { AU_SCALE } from "../../utils/viz/layout.ts";

const TICKS_AU = [0, 5, 10, 15, 20, 25, 30];
const AXIS_END_AU = 31;

/** A ruler in astronomical units for the distance view. Fades out elsewhere. */
export function DistanceAxis({
	visible,
	camera,
	size,
}: {
	visible: boolean;
	camera: Camera;
	size: Size;
}) {
	const at = (au: number) => toScreen(camera, size, au * AU_SCALE, 0);
	const origin = at(0);

	return (
		<g
			className="pointer-events-none transition-opacity duration-500"
			opacity={visible ? 1 : 0}
		>
			<line
				x1={origin.x}
				x2={at(AXIS_END_AU).x}
				y1={origin.y}
				y2={origin.y}
				className="stroke-slate-700"
			/>
			{TICKS_AU.map((au) => {
				const { x } = at(au);
				return (
					<g key={au}>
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
							className="fill-slate-500 text-[11px]"
						>
							{au} AU
						</text>
					</g>
				);
			})}
		</g>
	);
}
