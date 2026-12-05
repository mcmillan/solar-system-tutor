import { RING_COLOUR } from "../../content/appearance.ts";

/** Each ring's size and stroke width, as multiples of Saturn's radius. */
const RINGS = [
	{ rx: 1.42, ry: 0.36, width: 0.1, opacity: 0.5 },
	{ rx: 1.78, ry: 0.45, width: 0.2, opacity: 0.8 },
];

/** Saturn's rings, split so the near half can be drawn over the planet. */
export function SaturnRings({
	x,
	y,
	r,
	half,
}: {
	x: number;
	y: number;
	r: number;
	half: "back" | "front";
}) {
	// Sweep over the top for the far half and under the bottom for the near half.
	const sweep = half === "back" ? 1 : 0;
	return (
		<g transform={`rotate(-14 ${x} ${y})`} fill="none" stroke={RING_COLOUR}>
			{RINGS.map((ring) => (
				<path
					key={ring.rx}
					d={`M ${x - ring.rx * r} ${y} A ${ring.rx * r} ${ring.ry * r} 0 0 ${sweep} ${x + ring.rx * r} ${y}`}
					strokeWidth={ring.width * r}
					opacity={ring.opacity}
				/>
			))}
		</g>
	);
}
