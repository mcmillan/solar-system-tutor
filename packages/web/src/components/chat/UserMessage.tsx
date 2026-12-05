/** A question from the learner. */
export function UserMessage({ text }: { text: string }) {
	return (
		<p className="ml-auto w-fit max-w-[85%] animate-fade-in whitespace-pre-wrap rounded-xl rounded-br-sm bg-amber-300 px-3.5 py-2 text-slate-950 text-sm">
			<span className="sr-only">You asked: </span>
			{text}
		</p>
	);
}
