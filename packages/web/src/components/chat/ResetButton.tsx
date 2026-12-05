import { useEffect, useState } from "react";
import { useStore } from "../../store/index.ts";

const CONFIRM_WINDOW_MS = 4000;

/**
 * Clears saved progress and starts the lesson again. Asks for a second
 * press to confirm, since it cannot be undone.
 */
export function ResetButton() {
	const resetProgress = useStore((s) => s.resetProgress);
	const [confirming, setConfirming] = useState(false);

	useEffect(() => {
		if (!confirming) return;
		const timer = setTimeout(() => setConfirming(false), CONFIRM_WINDOW_MS);
		return () => clearTimeout(timer);
	}, [confirming]);

	const onClick = () => {
		if (!confirming) {
			setConfirming(true);
			return;
		}
		resetProgress();
		setConfirming(false);
	};

	return (
		<button
			type="button"
			onClick={onClick}
			className={`rounded px-1.5 py-0.5 text-xs transition-colors ${
				confirming
					? "bg-rose-950/60 text-rose-200"
					: "text-slate-500 hover:text-slate-300"
			}`}
		>
			{confirming ? "Press again to erase progress" : "Start over"}
		</button>
	);
}
