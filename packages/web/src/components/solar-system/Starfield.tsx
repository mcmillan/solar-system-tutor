import { memo } from "react";
import { seededRng } from "../../utils/random.ts";

const rng = seededRng(7);
const STARS = Array.from({ length: 160 }, (_, index) => ({
	key: index,
	x: `${(rng() * 100).toFixed(2)}%`,
	y: `${(rng() * 100).toFixed(2)}%`,
	r: 0.4 + rng() * 0.9,
	opacity: 0.25 + rng() * 0.55,
}));

/** A fixed backdrop of stars. It does not move with the camera. */
export const Starfield = memo(function Starfield() {
	return (
		<svg
			aria-hidden="true"
			className="pointer-events-none absolute inset-0 h-full w-full"
		>
			{STARS.map((star) => (
				<circle
					key={star.key}
					cx={star.x}
					cy={star.y}
					r={star.r}
					fill="white"
					opacity={star.opacity}
				/>
			))}
		</svg>
	);
});
