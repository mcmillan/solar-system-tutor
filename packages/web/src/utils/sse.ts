/** One server-sent event: its `event:` name (if any) and its `data:` payload. */
export type SseMessage = { event: string | null; data: string };

/**
 * Decodes a server-sent event stream. Handles events split across chunks,
 * multi-line data and comment lines; ignores fields other than event and data.
 */
export async function* parseSse(
	body: ReadableStream<Uint8Array>,
): AsyncGenerator<SseMessage> {
	const reader = body.getReader();
	const decoder = new TextDecoder();
	let buffer = "";
	try {
		while (true) {
			const { done, value } = await reader.read();
			if (done) break;
			buffer += decoder
				.decode(value, { stream: true })
				.replaceAll("\r\n", "\n");
			let boundary = buffer.indexOf("\n\n");
			while (boundary !== -1) {
				const message = parseFrame(buffer.slice(0, boundary));
				if (message) yield message;
				buffer = buffer.slice(boundary + 2);
				boundary = buffer.indexOf("\n\n");
			}
		}
	} finally {
		reader.releaseLock();
	}
}

function parseFrame(frame: string): SseMessage | null {
	let event: string | null = null;
	const data: string[] = [];
	for (const line of frame.split("\n")) {
		if (line.startsWith("event:")) event = line.slice(6).trim();
		else if (line.startsWith("data:"))
			data.push(line.slice(5).replace(/^ /, ""));
	}
	return data.length > 0 ? { event, data: data.join("\n") } : null;
}
