import { LABEL_ROW_PX, type LabelSpec } from "../../utils/viz/layout.ts";
import type { ScreenBody } from "../../utils/viz/scene.ts";

/** A body's name, placed above, below or inside its disc. */
export function BodyLabel({
	body,
	label,
	name,
	focused,
}: {
	body: ScreenBody;
	label: LabelSpec;
	name: string;
	focused: boolean;
}) {
	const { x, y, r } = body;
	const weight = focused ? "font-semibold" : "font-normal";

	if (label.side === "inside") {
		// Used for the Sun in the size line-up, where only its edge is in view.
		return (
			<text
				x={x + r - 12}
				y={y + 4}
				textAnchor="end"
				className={`pointer-events-none fill-amber-950 text-xs ${weight}`}
			>
				{name}
			</text>
		);
	}

	const below = label.side === "below";
	const stagger = label.level * LABEL_ROW_PX;
	const baseline = below ? y + r + 17 + stagger : y - r - 9 - stagger;
	return (
		<g className="pointer-events-none">
			{label.level > 0 && (
				// A leader line from the disc to a label that has been moved away.
				<line
					x1={x}
					x2={x}
					y1={below ? y + r + 3 : y - r - 3}
					y2={below ? baseline - 13 : baseline + 5}
					className="stroke-slate-600"
				/>
			)}
			<text
				x={x}
				y={baseline}
				textAnchor="middle"
				className={`text-xs ${weight} ${focused ? "fill-white" : "fill-slate-300"}`}
			>
				{name}
			</text>
		</g>
	);
}
