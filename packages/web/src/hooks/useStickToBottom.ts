import { type RefObject, useEffect, useRef } from "react";

/**
 * Keeps the newest item of a scrolling thread in view whenever `trigger`
 * changes. Normally that means scrolling to the very bottom. With
 * `showLastFromTop`, the last item is instead brought to the top of the
 * view, for an item tall enough that its start would otherwise be cut off.
 */
export function useStickToBottom<T extends HTMLElement>(
	trigger: unknown,
	options: { smooth: boolean; showLastFromTop: boolean },
): RefObject<T | null> {
	const ref = useRef<T>(null);
	const isFirst = useRef(true);
	const { smooth, showLastFromTop } = options;

	// biome-ignore lint/correctness/useExhaustiveDependencies: `trigger` is what the effect reacts to, not something it reads
	useEffect(() => {
		const element = ref.current;
		if (!element) return;
		const last = element.lastElementChild as HTMLElement | null;
		const top =
			showLastFromTop && last
				? last.offsetTop - element.offsetTop - TOP_GAP_PX
				: element.scrollHeight;
		element.scrollTo({
			top,
			behavior: smooth && !isFirst.current ? "smooth" : "instant",
		});
		isFirst.current = false;
	}, [trigger, smooth, showLastFromTop]);

	return ref;
}

/** Space left above an item brought to the top of the view. */
const TOP_GAP_PX = 12;
