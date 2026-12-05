import { type ReactNode, useEffect, useRef } from "react";

/** Shared frame for the views that can occupy the right-hand pane. */

export const PRIMARY_BUTTON =
	"w-full rounded-lg bg-amber-300 px-4 py-2.5 font-medium text-slate-950 text-sm transition-colors enabled:hover:bg-amber-200 disabled:opacity-40";

export const SECONDARY_BUTTON =
	"w-full rounded-lg border border-slate-700 px-4 py-2.5 font-medium text-slate-200 text-sm transition-colors enabled:hover:bg-slate-800 disabled:opacity-40";

export function PaneHeader({
	title,
	aside,
	focusOnMount = false,
	children,
}: {
	title: string;
	/**
	 * Moves keyboard and screen-reader focus to the title when the pane
	 * appears, so that a change of view is announced and tabbing starts here.
	 */
	focusOnMount?: boolean;
	/** A minor control shown beside the title. */
	aside?: ReactNode;
	/** Shown at the right-hand end, typically progress. */
	children?: ReactNode;
}) {
	const heading = useRef<HTMLHeadingElement>(null);
	useEffect(() => {
		if (focusOnMount) heading.current?.focus();
	}, [focusOnMount]);

	return (
		<header className="flex items-center justify-between gap-4 border-slate-800 border-b px-4 py-3">
			<div className="flex min-w-0 items-baseline gap-3 whitespace-nowrap">
				<h1
					ref={heading}
					tabIndex={-1}
					className="truncate font-semibold outline-none"
				>
					{title}
				</h1>
				{aside}
			</div>
			{children}
		</header>
	);
}

export function PaneFooter({ children }: { children: ReactNode }) {
	return (
		<footer className="space-y-3 border-slate-800 border-t px-4 py-3">
			{children}
		</footer>
	);
}
