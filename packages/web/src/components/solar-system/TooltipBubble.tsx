import type { Size } from "../../utils/viz/camera.ts";
import { LABEL_ROW_PX, type LabelSpec } from "../../utils/viz/layout.ts";
import type { ScreenBody } from "../../utils/viz/scene.ts";

const HALF_WIDTH_PX = 120;
const EDGE_MARGIN_PX = 12;
/** Height reserved at the top of the pane for the toolbar. */
const TOOLBAR_CLEARANCE_PX = 120;
/**
 * Below this pane height (a phone held upright), the toolbar wraps onto
 * several rows and there is no room above a body, so callouts go beneath.
 */
const SHORT_PANE_PX = 420;

/** A short callout anchored to a body, drawn as HTML so the text can wrap. */
export function TooltipBubble({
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
		label.side === side ? 26 + label.level * LABEL_ROW_PX : 0;

	// Prefer sitting above the body; drop below if that would hit the toolbar.
	const topIfAbove = body.y - r - 12 - labelRoom("above");
	const above =
		topIfAbove > TOOLBAR_CLEARANCE_PX && size.height >= SHORT_PANE_PX;
	const top = above ? topIfAbove : body.y + r + 12 + labelRoom("below");

	const minLeft = HALF_WIDTH_PX + EDGE_MARGIN_PX;
	const left = Math.min(
		Math.max(anchorX, minLeft),
		Math.max(size.width - minLeft, minLeft),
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
