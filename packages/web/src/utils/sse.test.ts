import { describe, expect, it } from "vitest";
import { parseSse, type SseMessage } from "./sse.ts";

function streamOf(...chunks: string[]): ReadableStream<Uint8Array> {
	const encoder = new TextEncoder();
	return new ReadableStream({
		start(controller) {
			for (const chunk of chunks) controller.enqueue(encoder.encode(chunk));
			controller.close();
		},
	});
}

async function collect(stream: ReadableStream<Uint8Array>) {
	const messages: SseMessage[] = [];
	for await (const message of parseSse(stream)) messages.push(message);
	return messages;
}

describe("parseSse", () => {
	it("reads events with names and data", async () => {
		expect(
			await collect(
				streamOf("event: text\ndata: one\n\nevent: done\ndata: two\n\n"),
			),
		).toEqual([
			{ event: "text", data: "one" },
			{ event: "done", data: "two" },
		]);
	});

	it("joins events that arrive split across chunks", async () => {
		expect(
			await collect(
				streamOf("event: te", 'xt\ndata: {"a"', ":1}\n", "\ndata: x\n\n"),
			),
		).toEqual([
			{ event: "text", data: '{"a":1}' },
			{ event: null, data: "x" },
		]);
	});

	it("joins multi-line data and skips comments and unknown fields", async () => {
		expect(
			await collect(streamOf(": keep-alive\n\nid: 7\ndata: a\ndata: b\n\n")),
		).toEqual([{ event: null, data: "a\nb" }]);
	});

	it("accepts CRLF line endings", async () => {
		expect(await collect(streamOf("event: text\r\ndata: hi\r\n\r\n"))).toEqual([
			{ event: "text", data: "hi" },
		]);
	});

	it("drops an unterminated final event", async () => {
		expect(await collect(streamOf("data: whole\n\ndata: part"))).toEqual([
			{ event: null, data: "whole" },
		]);
	});
});
