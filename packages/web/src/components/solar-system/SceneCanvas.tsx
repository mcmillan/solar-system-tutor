import {
	BODIES,
	BODY_IDS,
	type BodyId,
	PLANET_IDS,
} from "@inkling-exercise/shared";
import {
	type KeyboardEvent,
	type PointerEvent,
	useEffect,
	useMemo,
	useRef,
} from "react";
import { BANDS, RING_COLOUR } from "../../content/appearance.ts";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion.ts";
import { useScene } from "../../hooks/useScene.ts";
import { useStore } from "../../store/index.ts";
import {
	panCamera,
	type Size,
	toScreen,
	zoomCamera,
} from "../../utils/viz/camera.ts";
import {
	AU_SCALE,
	computeLayout,
	type LabelSpec,
	ORBIT_RADIUS,
} from "../../utils/viz/layout.ts";

type ScreenBody = { id: BodyId; x: number; y: number; r: number };

const AU_TICKS = [0, 5, 10, 15, 20, 25, 30];
const LABEL_ROW = 15;
const DRAG_THRESHOLD = 4;
const FADE = "transition-opacity duration-500";

/** The SVG scene: draws the bodies and handles pointer and keyboard input. */
export function SceneCanvas({ size }: { size: Size }) {
	const view = useStore((s) => s.view);
	const manualCamera = useStore((s) => s.manualCamera);
	const dispatchView = useStore((s) => s.dispatchView);
	const setManualCamera = useStore((s) => s.setManualCamera);
	const reducedMotion = usePrefersReducedMotion();
	const scene = useScene(view, manualCamera, size, !reducedMotion);

	const labels = useMemo(
		() => computeLayout(view.mode, view.sortBy, 0).labels,
		[view.mode, view.sortBy],
	);

	const { camera } = scene;
	const bodies: ScreenBody[] = BODY_IDS.map((id) => {
		const placement = scene.bodies[id];
		const { x, y } = toScreen(camera, size, placement.x, placement.y);
		return { id, x, y, r: placement.rWorld * camera.scale + placement.rPx };
	});
	const sun = bodies[0] as ScreenBody;

	// --- Manual pan and zoom ------------------------------------------------

	const svgRef = useRef<SVGSVGElement>(null);
	const cameraRef = useRef(camera);
	cameraRef.current = camera;
	const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
	const justDragged = useRef(false);

	/** The camera a manual gesture should start from. */
	const baseCamera = () =>
		useStore.getState().manualCamera ?? cameraRef.current;

	const onPointerDown = (event: PointerEvent<SVGSVGElement>) => {
		if (event.button !== 0) return;
		drag.current = { x: event.clientX, y: event.clientY, moved: false };
		justDragged.current = false;
	};

	const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
		const state = drag.current;
		if (!state) return;
		const dx = event.clientX - state.x;
		const dy = event.clientY - state.y;
		if (!state.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
		if (!state.moved) {
			state.moved = true;
			justDragged.current = true;
			event.currentTarget.setPointerCapture(event.pointerId);
		}
		state.x = event.clientX;
		state.y = event.clientY;
		setManualCamera(panCamera(baseCamera(), dx, dy));
	};

	const onPointerUp = () => {
		drag.current = null;
	};

	const onBackgroundClick = () => {
		if (justDragged.current) return;
		if (view.focus) dispatchView({ type: "focus_body", body: null });
	};

	useEffect(() => {
		const svg = svgRef.current;
		if (!svg) return;
		// Registered by hand because React's wheel listeners are passive, and
		// zooming must stop the page from scrolling.
		const onWheel = (event: WheelEvent) => {
			event.preventDefault();
			const box = svg.getBoundingClientRect();
			const base = useStore.getState().manualCamera ?? cameraRef.current;
			setManualCamera(
				zoomCamera(
					base,
					size,
					Math.exp(-event.deltaY * 0.0015),
					event.clientX - box.left,
					event.clientY - box.top,
				),
			);
		};
		svg.addEventListener("wheel", onWheel, { passive: false });
		return () => svg.removeEventListener("wheel", onWheel);
	}, [size, setManualCamera]);

	// --- Body interaction ---------------------------------------------------

	const toggleFocus = (id: BodyId) => {
		if (justDragged.current) return;
		dispatchView({ type: "focus_body", body: view.focus === id ? null : id });
	};

	const dimmed = (id: BodyId) =>
		view.highlighted.length > 0 && !view.highlighted.includes(id);

	const axisY = sun.y;
	const axisEnd = toScreen(camera, size, 31 * AU_SCALE, 0).x;

	const tooltipBody = view.tooltip
		? bodies.find((body) => body.id === view.tooltip?.body)
		: undefined;

	return (
		<>
			{svg()}
			{view.tooltip && tooltipBody && (
				<TooltipBubble
					// Remount on change so the entry animation replays.
					key={`${view.tooltip.body}:${view.tooltip.text}`}
					body={tooltipBody}
					label={labels[tooltipBody.id]}
					text={view.tooltip.text}
					size={size}
				/>
			)}
		</>
	);

	function svg() {
		return (
			<svg
				ref={svgRef}
				width={size.width}
				height={size.height}
				className="absolute inset-0 touch-none select-none"
				onPointerDown={onPointerDown}
				onPointerMove={onPointerMove}
				onPointerUp={onPointerUp}
				onPointerCancel={onPointerUp}
			>
				<title>The solar system</title>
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

				{/* biome-ignore lint/a11y/noStaticElementInteractions: clicking empty space is a pointer shortcut; Reset view is the keyboard route */}
				<rect
					width={size.width}
					height={size.height}
					fill="transparent"
					onClick={onBackgroundClick}
				/>

				<g
					className={`pointer-events-none ${FADE}`}
					opacity={view.mode === "orbit" ? 1 : 0}
				>
					{PLANET_IDS.map((id) => (
						<circle
							key={id}
							cx={sun.x}
							cy={sun.y}
							r={ORBIT_RADIUS[id] * camera.scale}
							fill="none"
							className="stroke-slate-700/70"
						/>
					))}
				</g>

				<g
					className={`pointer-events-none ${FADE}`}
					opacity={view.mode === "distance" ? 1 : 0}
				>
					<line
						x1={sun.x}
						x2={axisEnd}
						y1={axisY}
						y2={axisY}
						className="stroke-slate-700"
					/>
					{AU_TICKS.map((au) => {
						const x = toScreen(camera, size, au * AU_SCALE, 0).x;
						return (
							<g key={au}>
								<line
									x1={x}
									x2={x}
									y1={axisY + 62}
									y2={axisY + 70}
									className="stroke-slate-600"
								/>
								<text
									x={x}
									y={axisY + 86}
									textAnchor="middle"
									className="fill-slate-500 text-[11px]"
								>
									{au} AU
								</text>
							</g>
						);
					})}
				</g>

				{bodies.map((body) => (
					<BodySprite
						key={body.id}
						body={body}
						label={labels[body.id]}
						dimmed={dimmed(body.id)}
						focused={view.focus === body.id}
						onActivate={() => toggleFocus(body.id)}
					/>
				))}
			</svg>
		);
	}
}

/** A short callout anchored to a body, drawn as HTML so the text can wrap. */
function TooltipBubble({
	body,
	label,
	text,
	size,
}: {
	body: ScreenBody;
	label: LabelSpec;
	text: string;
	size: Size;
}) {
	// When only the Sun's edge is in view, anchor to the edge, not the centre.
	const inside = label.side === "inside";
	const anchorX = inside ? body.x + body.r - 30 : body.x;
	const r = inside ? 14 : body.r;
	const labelRoom = (side: LabelSpec["side"]) =>
		label.side === side ? 26 + label.level * LABEL_ROW : 0;

	// Prefer sitting above the body; drop below if that would hit the toolbar.
	const topIfAbove = body.y - r - 12 - labelRoom("above");
	const above = topIfAbove > 120;
	const top = above ? topIfAbove : body.y + r + 12 + labelRoom("below");

	const halfWidth = 120;
	const margin = 12;
	const left = Math.min(
		Math.max(anchorX, halfWidth + margin),
		Math.max(size.width - halfWidth - margin, halfWidth + margin),
	);
	const caretShift = Math.min(Math.max(anchorX - left, -100), 100);

	return (
		<div
			role="status"
			className="pointer-events-none absolute w-60 animate-fade-in"
			style={{
				left,
				top,
				transform: `translate(-50%, ${above ? "-100%" : "0"})`,
			}}
		>
			<div className="relative rounded-lg border border-amber-300/60 bg-slate-900/95 px-3 py-2 text-slate-100 text-sm leading-snug shadow-black/50 shadow-lg">
				<span
					aria-hidden="true"
					className={`absolute h-2.5 w-2.5 rotate-45 border-amber-300/60 bg-slate-900 ${
						above
							? "-bottom-1.5 border-r border-b"
							: "-top-1.5 border-t border-l"
					}`}
					style={{ left: `calc(50% + ${caretShift}px - 5px)` }}
				/>
				{text}
			</div>
		</div>
	);
}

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

function BodySprite({
	body,
	label,
	dimmed,
	focused,
	onActivate,
}: {
	body: ScreenBody;
	label: LabelSpec;
	dimmed: boolean;
	focused: boolean;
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
			tabIndex={0}
			aria-label={focused ? `${name}, focused` : `Focus on ${name}`}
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
			<BodyLabel body={body} label={label} name={name} focused={focused} />
		</g>
	);
}

/**
 * A halo around the Sun. Its width is capped in pixels, so that it does not
 * wash over the planets when the Sun is drawn at its true, enormous size.
 */
function SunGlow({ x, y, r }: { x: number; y: number; r: number }) {
	const outer = r + Math.min(r * 0.7, 36);
	return (
		<>
			<radialGradient id="sun-glow">
				<stop offset={r / outer} stopColor="#ffb347" stopOpacity="0.5" />
				<stop offset="1" stopColor="#ffb347" stopOpacity="0" />
			</radialGradient>
			<circle cx={x} cy={y} r={outer} fill="url(#sun-glow)" />
		</>
	);
}

/** Saturn's rings, split so the near half can be drawn over the planet. */
function SaturnRings({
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
	const rings = [
		{ rx: 1.42 * r, ry: 0.36 * r, width: 0.1 * r, opacity: 0.5 },
		{ rx: 1.78 * r, ry: 0.45 * r, width: 0.2 * r, opacity: 0.8 },
	];
	// Sweep over the top for the far half and under the bottom for the near half.
	const sweep = half === "back" ? 1 : 0;
	return (
		<g transform={`rotate(-14 ${x} ${y})`} fill="none" stroke={RING_COLOUR}>
			{rings.map((ring) => (
				<path
					key={ring.rx}
					d={`M ${x - ring.rx} ${y} A ${ring.rx} ${ring.ry} 0 0 ${sweep} ${x + ring.rx} ${y}`}
					strokeWidth={ring.width}
					opacity={ring.opacity}
				/>
			))}
		</g>
	);
}

function BodyLabel({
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

	const direction = label.side === "below" ? 1 : -1;
	const offset = label.level * LABEL_ROW;
	const baseline =
		label.side === "below" ? y + r + 17 + offset : y - r - 9 - offset;
	return (
		<g className="pointer-events-none">
			{label.level > 0 && (
				<line
					x1={x}
					x2={x}
					y1={y + direction * (r + 3)}
					y2={baseline - direction * 13 + (direction === 1 ? 0 : 8)}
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
