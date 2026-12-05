import { type RefObject, useEffect, useRef, useState } from "react";
import type { Size } from "../utils/viz/camera.ts";

/** Tracks an element's content size in CSS pixels. Null until first measured. */
export function useElementSize<T extends Element>(): [
	RefObject<T | null>,
	Size | null,
] {
	const ref = useRef<T>(null);
	const [size, setSize] = useState<Size | null>(null);

	useEffect(() => {
		const element = ref.current;
		if (!element) return;
		const observer = new ResizeObserver(([entry]) => {
			if (!entry) return;
			const { width, height } = entry.contentRect;
			setSize((previous) =>
				previous?.width === width && previous.height === height
					? previous
					: { width, height },
			);
		});
		observer.observe(element);
		return () => observer.disconnect();
	}, []);

	return [ref, size];
}
