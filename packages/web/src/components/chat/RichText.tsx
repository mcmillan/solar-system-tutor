import { useMemo } from "react";
import { parseRichText } from "../../utils/richText.ts";

/** Renders text with paragraphs and **bold** terms. */
export function RichText({ text }: { text: string }) {
	const paragraphs = useMemo(() => parseRichText(text), [text]);
	return (
		<div className="space-y-2">
			{paragraphs.map((runs, paragraphIndex) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: paragraphs of fixed text never reorder
				<p key={paragraphIndex}>
					{runs.map((run, runIndex) =>
						run.bold ? (
							// biome-ignore lint/suspicious/noArrayIndexKey: as above
							<strong key={runIndex} className="font-semibold text-white">
								{run.text}
							</strong>
						) : (
							run.text
						),
					)}
				</p>
			))}
		</div>
	);
}
