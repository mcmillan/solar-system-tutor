/**
 * A halo around the Sun. Its width is capped in pixels, so that it does not
 * wash over the planets when the Sun is drawn at its true, enormous size.
 */
export function SunGlow({ x, y, r }: { x: number; y: number; r: number }) {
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
