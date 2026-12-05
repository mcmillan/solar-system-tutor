/** A run of text that is either plain or emphasised. */
export type TextRun = { text: string; bold: boolean };

/**
 * Parses the small markup used by lesson text and tutor replies: blank lines
 * separate paragraphs and **double asterisks** mark emphasis. Returns one
 * list of runs per paragraph. Unpaired asterisks are left as they are.
 */
export function parseRichText(source: string): TextRun[][] {
	return source
		.split(/\n\s*\n/)
		.map((paragraph) => paragraph.trim())
		.filter((paragraph) => paragraph.length > 0)
		.map(parseParagraph);
}

function parseParagraph(paragraph: string): TextRun[] {
	const runs: TextRun[] = [];
	const pattern = /\*\*(.+?)\*\*/g;
	let cursor = 0;
	for (const match of paragraph.matchAll(pattern)) {
		if (match.index > cursor) {
			runs.push({ text: paragraph.slice(cursor, match.index), bold: false });
		}
		runs.push({ text: match[1] as string, bold: true });
		cursor = match.index + match[0].length;
	}
	if (cursor < paragraph.length) {
		runs.push({ text: paragraph.slice(cursor), bold: false });
	}
	return runs;
}
