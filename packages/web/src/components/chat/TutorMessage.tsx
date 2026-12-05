import type { ThreadItem } from "../../store/sessionSlice.ts";
import { RichText } from "./RichText.tsx";

/** A reply from the tutor, which may still be arriving. */
export function TutorMessage({
	text,
	status,
}: Pick<ThreadItem & { kind: "tutor" }, "text" | "status">) {
	const waiting = status === "streaming" && text.trim() === "";

	return (
		<div
			aria-busy={status === "streaming"}
			className={`w-fit max-w-[92%] animate-fade-in rounded-xl rounded-tl-sm border px-3.5 py-2.5 text-sm leading-relaxed ${
				status === "error"
					? "border-rose-400/40 bg-rose-950/30 text-rose-100"
					: "border-slate-800 bg-slate-900 text-slate-300"
			}`}
		>
			<span className="sr-only">Tutor: </span>
			{waiting ? <TypingDots /> : <RichText text={text} />}
		</div>
	);
}

function TypingDots() {
	return (
		<span className="flex h-5 items-center gap-1" role="status">
			<span className="sr-only">The tutor is thinking</span>
			{[0, 150, 300].map((delay) => (
				<span
					key={delay}
					aria-hidden="true"
					className="h-1.5 w-1.5 animate-pulse rounded-full bg-slate-500"
					style={{ animationDelay: `${delay}ms` }}
				/>
			))}
		</span>
	);
}
