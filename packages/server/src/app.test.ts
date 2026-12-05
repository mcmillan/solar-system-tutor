import Anthropic from "@anthropic-ai/sdk";
import type { ChatEvent } from "@solar-system-tutor/shared";
import { describe, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";
import { SYSTEM_PROMPT } from "./systemPrompt.ts";
import type { TutorClient } from "./tutor.ts";

type StreamParams = Parameters<TutorClient["messages"]["stream"]>[0];

/**
 * A stand-in for the Anthropic client. Its stream yields the given text as
 * deltas and then resolves to `final`, or throws `failure` if one is given.
 */
function fakeClient(options: {
	text?: string[];
	final?: Partial<Anthropic.Message>;
	failure?: unknown;
}) {
	const stream = vi.fn((_params: StreamParams) => ({
		async *[Symbol.asyncIterator]() {
			if (options.failure) throw options.failure;
			for (const text of options.text ?? []) {
				yield {
					type: "content_block_delta",
					index: 0,
					delta: { type: "text_delta", text },
				};
			}
		},
		finalMessage: async () => ({
			stop_reason: "end_turn",
			content: [],
			...options.final,
		}),
	}));
	return {
		client: { messages: { stream } } as unknown as TutorClient,
		stream,
	};
}

const question = { role: "user", content: "Why is Mars red?" };

function post(app: ReturnType<typeof createApp>, body: unknown) {
	return app.request("/api/chat", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: typeof body === "string" ? body : JSON.stringify(body),
	});
}

/** Reads a server-sent event stream into the events it carried. */
async function readEvents(res: Response): Promise<ChatEvent[]> {
	const text = await res.text();
	return text
		.split("\n\n")
		.map((frame) => frame.match(/^data: (.*)$/m)?.[1])
		.filter((data) => data !== undefined)
		.map((data) => JSON.parse(data) as ChatEvent);
}

describe("GET /api/health", () => {
	it("reports whether the tutor has a client to use", async () => {
		const without = await createApp({ anthropic: null }).request("/api/health");
		expect(await without.json()).toEqual({ ok: true, tutorAvailable: false });

		const withClient = await createApp({
			anthropic: fakeClient({}).client,
		}).request("/api/health");
		expect(await withClient.json()).toEqual({ ok: true, tutorAvailable: true });
	});
});

describe("POST /api/chat", () => {
	it("answers 503 when no API key is configured", async () => {
		const res = await post(createApp({ anthropic: null }), {
			messages: [question],
		});
		expect(res.status).toBe(503);
		expect(await res.json()).toMatchObject({ error: { kind: "unavailable" } });
	});

	it.each([
		["malformed JSON", "{not json"],
		["a missing conversation", {}],
		[
			"a conversation ending with the assistant",
			{
				messages: [question, { role: "assistant", content: "Rust." }],
			},
		],
	])("answers 400 for %s without calling the model", async (_label, body) => {
		const { client, stream } = fakeClient({});
		const res = await post(createApp({ anthropic: client }), body);
		expect(res.status).toBe(400);
		expect(await res.json()).toMatchObject({ error: { kind: "bad_request" } });
		expect(stream).not.toHaveBeenCalled();
	});

	it("answers 413 for an oversized body", async () => {
		const { client } = fakeClient({});
		const res = await post(createApp({ anthropic: client }), {
			messages: [{ role: "user", content: "x".repeat(600 * 1024) }],
		});
		expect(res.status).toBe(413);
	});

	it("sends the system prompt, tools and conversation to the model", async () => {
		const { client, stream } = fakeClient({});
		const messages = [
			question,
			{
				role: "assistant",
				content: [{ type: "thinking", thinking: "", signature: "sig" }],
			},
			{ role: "user", content: "And Venus?" },
		];
		await (await post(createApp({ anthropic: client }), { messages })).text();

		const params = stream.mock.calls[0]?.[0];
		expect(params?.model).toBe("claude-sonnet-5-5");
		expect(params?.system).toEqual([
			{
				type: "text",
				text: SYSTEM_PROMPT,
				cache_control: { type: "ephemeral" },
			},
		]);
		expect(params?.tools?.map((tool) => "name" in tool && tool.name)).toEqual([
			"set_view",
			"focus_body",
			"highlight_bodies",
			"show_tooltip",
			"reset_view",
		]);
		expect(params?.output_config).toEqual({ effort: "low" });
		// The conversation, reasoning blocks included, is passed on untouched.
		expect(params?.messages).toEqual(messages);
	});

	it("streams text and then the finished turn", async () => {
		const content = [{ type: "text", text: "Rusty dust." }];
		const { client } = fakeClient({
			text: ["Rusty ", "dust."],
			final: { content } as Partial<Anthropic.Message>,
		});
		const res = await post(createApp({ anthropic: client }), {
			messages: [question],
		});

		expect(res.status).toBe(200);
		expect(res.headers.get("Content-Type")).toContain("text/event-stream");
		expect(await readEvents(res)).toEqual([
			{ type: "text", text: "Rusty " },
			{ type: "text", text: "dust." },
			{ type: "done", stopReason: "end_turn", content },
		]);
	});

	it("passes tool calls to the browser when the model stops to use them", async () => {
		const content = [
			{ type: "thinking", thinking: "", signature: "sig" },
			{
				type: "tool_use",
				id: "tu_1",
				name: "focus_body",
				input: { body: "mars" },
			},
		];
		const { client } = fakeClient({
			final: { stop_reason: "tool_use", content } as Partial<Anthropic.Message>,
		});
		const events = await readEvents(
			await post(createApp({ anthropic: client }), { messages: [question] }),
		);

		expect(events).toEqual([
			{
				type: "tool_use",
				id: "tu_1",
				name: "focus_body",
				input: { body: "mars" },
			},
			{ type: "done", stopReason: "tool_use", content },
		]);
	});

	it("withholds tool calls from a turn that was cut short", async () => {
		const content = [
			{ type: "tool_use", id: "tu_1", name: "set_view", input: {} },
		];
		const { client } = fakeClient({
			final: {
				stop_reason: "max_tokens",
				content,
			} as Partial<Anthropic.Message>,
		});
		const events = await readEvents(
			await post(createApp({ anthropic: client }), { messages: [question] }),
		);

		expect(events.map((event) => event.type)).toEqual(["done"]);
	});

	it.each([
		[
			"a rejected API key as unavailable",
			new Anthropic.AuthenticationError(
				401,
				undefined,
				"bad key",
				new Headers(),
			),
			"unavailable",
		],
		[
			"a rate limit as busy",
			new Anthropic.RateLimitError(429, undefined, "slow down", new Headers()),
			"busy",
		],
		["an unexpected failure as an error", new Error("boom"), "error"],
	])("reports %s", async (_label, failure, kind) => {
		vi.spyOn(console, "error").mockImplementation(() => {});
		const { client } = fakeClient({ failure });
		const events = await readEvents(
			await post(createApp({ anthropic: client }), { messages: [question] }),
		);

		expect(events).toHaveLength(1);
		expect(events[0]).toMatchObject({ type: "error", kind });
		// The upstream error text is logged, never sent to the browser.
		expect(JSON.stringify(events)).not.toMatch(/bad key|slow down|boom/);
	});
});
