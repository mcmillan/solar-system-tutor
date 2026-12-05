import { type RefObject, useEffect, useRef } from "react";

/**
 * Keeps a scrolling element at its bottom whenever `trigger` changes, so the
 * newest message in a thread is always in view.
 */
export function useStickToBottom<T extends HTMLElement>(
	trigger: unknown,
	smooth: boolean,
): RefObject<T | null> {
	const ref = useRef<T>(null);
	const isFirst = useRef(true);

	// biome-ignore lint/correctness/useExhaustiveDependencies: `trigger` is what the effect reacts to, not something it reads
	useEffect(() => {
		const element = ref.current;
		if (!element) return;
		element.scrollTo({
			top: element.scrollHeight,
			behavior: smooth && !isFirst.current ? "smooth" : "instant",
		});
		isFirst.current = false;
	}, [trigger, smooth]);

	return ref;
}
