import { BODIES } from "@solar-system-tutor/shared";
import type { KeyboardEvent } from "react";
import type { LabelSpec } from "../../utils/viz/layout.ts";
import type { ScreenBody } from "../../utils/viz/scene.ts";
import { BodyLabel } from "./BodyLabel.tsx";
import { SaturnRings } from "./SaturnRings.tsx";
import { SunGlow } from "./SunGlow.tsx";

/** One body: its disc, any rings or glow, and its name. Acts as a button. */
export function BodySprite({
	body,
	label,
	dimmed,
	focused,
	interactive,
	showLabel,
	onActivate,
}: {
	body: ScreenBody;
	label: LabelSpec;
	dimmed: boolean;
	focused: boolean;
	/** False while the diagram is locked: the body cannot be focused. */
	interactive: boolean;
	showLabel: boolean;
	onActivate: () => void;
}) {
	const { id, x, y, r } = body;
	const { name } = BODIES[id];

	const onKeyDown = (event: KeyboardEvent) => {
		if (event.key !== "Enter" && event.key !== " ") return;
		event.preventDefault();
		onActivate();
	};

	return (
		// biome-ignore lint/a11y/useSemanticElements: an SVG group cannot be a <button>
		<g
			role="button"
			tabIndex={interactive ? 0 : -1}
			aria-disabled={!interactive}
			aria-label={
				showLabel
					? focused
						? `${name}, focused`
						: `Focus on ${name}`
					: "A planet"
			}
			aria-pressed={focused}
			className="group cursor-pointer outline-none transition-opacity duration-500"
			opacity={dimmed ? 0.22 : 1}
			onClick={onActivate}
			onKeyDown={onKeyDown}
		>
			{/* A generous hit area, so small planets are easy to click. */}
			<circle cx={x} cy={y} r={Math.max(r + 4, 14)} fill="transparent" />
			{id === "sun" && <SunGlow x={x} y={y} r={r} />}
			{id === "saturn" && <SaturnRings x={x} y={y} r={r} half="back" />}
			<circle cx={x} cy={y} r={r} fill={`url(#band-${id})`} />
			{id !== "sun" && <circle cx={x} cy={y} r={r} fill="url(#shade)" />}
			{id === "saturn" && <SaturnRings x={x} y={y} r={r} half="front" />}
			<circle
				cx={x}
				cy={y}
				r={r + 5}
				fill="none"
				strokeWidth={2}
				className="stroke-amber-300 opacity-0 group-focus-visible:opacity-100"
			/>
			{showLabel && (
				<BodyLabel body={body} label={label} name={name} focused={focused} />
			)}
		</g>
	);
}
