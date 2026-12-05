/** A message from the app itself, rather than from the tutor or the learner. */
export function NoticeMessage({ text }: { text: string }) {
	return (
		<p className="animate-fade-in rounded-lg border border-slate-700 border-dashed px-3.5 py-2 text-slate-400 text-sm">
			{text}
		</p>
	);
}
