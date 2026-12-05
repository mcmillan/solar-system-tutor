import type { BodyId } from "@solar-system-tutor/shared";
import { useMemo, useRef } from "react";
import { usePanZoom } from "../../hooks/usePanZoom.ts";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion.ts";
import { useScene } from "../../hooks/useScene.ts";
import { useStore } from "../../store/index.ts";
import { selectQuizActive } from "../../store/quizSlice.ts";
import type { Size } from "../../utils/viz/camera.ts";
import { computeLayout } from "../../utils/viz/layout.ts";
import { projectBodies, type ScreenBody } from "../../utils/viz/scene.ts";
import { BodySprite } from "./BodySprite.tsx";
import { DistanceAxis } from "./DistanceAxis.tsx";
import { OrbitRings } from "./OrbitRings.tsx";
import { SceneDefs } from "./SceneDefs.tsx";
import { TooltipBubble } from "./TooltipBubble.tsx";

/** The scene itself: draws the bodies and handles pointer and keyboard input. */
export function SceneCanvas({ size }: { size: Size }) {
	const view = useStore((s) => s.view);
	const focusOn = useStore((s) => s.focusOn);
	// During a quiz the scene ignores input and hides the planets' names,
	// except for bodies highlighted once a question has been answered.
	const locked = useStore(selectQuizActive);
	const reducedMotion = usePrefersReducedMotion();
	const scene = useScene(size, !reducedMotion);

	const svgRef = useRef<SVGSVGElement>(null);
	const panZoom = usePanZoom(svgRef, size, scene.camera);

	const labels = useMemo(
		() => computeLayout(view.mode, view.sortBy, 0).labels,
		[view.mode, view.sortBy],
	);

	const bodies = projectBodies(scene, size);
	const sun = bodies[0] as ScreenBody;
	const tooltip = view.tooltip;
	const tooltipBody = tooltip && bodies.find((b) => b.id === tooltip.body);

	const toggleFocus = (id: BodyId) => {
		if (panZoom.wasDrag()) return;
		focusOn(view.focus === id ? null : id);
	};

	const onBackgroundClick = () => {
		if (panZoom.wasDrag()) return;
		if (view.focus) focusOn(null);
	};

	const isDimmed = (id: BodyId) =>
		view.highlighted.length > 0 && !view.highlighted.includes(id);

	return (
		<>
			<svg
				ref={svgRef}
				width={size.width}
				height={size.height}
				className={`absolute inset-0 touch-none select-none ${locked ? "pointer-events-none" : ""}`}
				{...panZoom.handlers}
			>
				<title>The solar system</title>
				<SceneDefs />

				{/* biome-ignore lint/a11y/noStaticElementInteractions: clicking empty space is a pointer shortcut; Reset view is the keyboard route */}
				<rect
					width={size.width}
					height={size.height}
					fill="transparent"
					onClick={onBackgroundClick}
				/>

				<OrbitRings
					visible={view.mode === "orbit"}
					sun={sun}
					scale={scene.camera.scale}
				/>
				<DistanceAxis
					visible={view.mode === "distance"}
					camera={scene.camera}
					size={size}
				/>

				{bodies.map((body) => (
					<BodySprite
						key={body.id}
						body={body}
						label={labels[body.id]}
						dimmed={isDimmed(body.id)}
						focused={view.focus === body.id}
						interactive={!locked}
						showLabel={!locked || view.highlighted.includes(body.id)}
						onActivate={() => toggleFocus(body.id)}
					/>
				))}
			</svg>

			{tooltip && tooltipBody && (
				<TooltipBubble
					// Remount on change so the entry animation replays.
					key={`${tooltip.body}:${tooltip.text}`}
					body={tooltipBody}
					label={labels[tooltipBody.id]}
					text={tooltip.text}
					size={size}
				/>
			)}
		</>
	);
}
