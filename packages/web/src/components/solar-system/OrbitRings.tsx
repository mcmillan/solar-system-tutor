import { PLANET_IDS } from "@solar-system-tutor/shared";
import { ORBIT_RADIUS } from "../../utils/viz/layout.ts";
import type { ScreenBody } from "../../utils/viz/scene.ts";

/** The planets' paths in the orbit view. Fades out in the other views. */
export function OrbitRings({
	visible,
	sun,
	scale,
}: {
	visible: boolean;
	sun: ScreenBody;
	scale: number;
}) {
	return (
		<g
			className="pointer-events-none transition-opacity duration-500"
			opacity={visible ? 1 : 0}
		>
			{PLANET_IDS.map((id) => (
				<circle
					key={id}
					cx={sun.x}
					cy={sun.y}
					r={ORBIT_RADIUS[id] * scale}
					fill="none"
					className="stroke-slate-700/70"
				/>
			))}
		</g>
	);
}
