import type { ChatEvent, ChatMessage } from "@inkling-exercise/shared";
import { beforeEach, describe, expect, it } from "vitest";
import { LESSON_STEPS } from "../content/lessonSteps.ts";
import { type AppStore, createAppStore } from "./index.ts";
import { HISTORY_RESTART_AT, selectLessonComplete } from "./sessionSlice.ts";

/**
 * A scripted tutor: each call to `streamChat` plays the next list of events
 * and records the conversation it was sent.
 */
function scriptedTutor(...turns: ChatEvent[][]) {
	const requests: ChatMessage[][] = [];
	const streamChat = async function* (messages: ChatMessage[]) {
		requests.push(messages);
		yield* turns[requests.length - 1] ?? [];
	};
	return { streamChat, requests };
}

const text = (value: string): ChatEvent => ({ type: "text", text: value });
const done = (
	stopReason: string,
	...content: { type: string }[]
): ChatEvent => ({
	type: "done",
	stopReason,
	content,
});
const answer = (value: string) => [
	text(value),
	done("end_turn", { type: "text", text: value } as { type: string }),
];

const lastItem = (store: AppStore) => store.getState().thread.at(-1);

describe("the lesson", () => {
	let store: AppStore;
	beforeEach(() => {
		store = createAppStore(scriptedTutor());
	});

	it("opens on the first step", () => {
		expect(store.getState().thread).toEqual([
			{ id: "item-0", kind: "lesson", stepId: LESSON_STEPS[0]?.id },
		]);
		expect(store.getState().stepIndex).toBe(0);
	});

	it("continues to the next step and sets up its view", () => {
		for (let i = 0; i < 4; i++) store.getState().continueLesson();
		const { thread, stepIndex, view } = store.getState();
		expect(stepIndex).toBe(4);
		expect(thread.at(-1)).toMatchObject({ kind: "lesson", stepId: "sizes" });
		expect(view.mode).toBe("sizes");
		expect(view.sortBy).toBe("size");
		expect(view.tooltip?.body).toBe("jupiter");
	});

	it("stops at the last step", () => {
		for (let i = 0; i < LESSON_STEPS.length + 3; i++) {
			store.getState().continueLesson();
		}
		const { thread, stepIndex } = store.getState();
		expect(stepIndex).toBe(LESSON_STEPS.length - 1);
		expect(thread).toHaveLength(LESSON_STEPS.length);
	});

	it("is complete only once the last step has been reached", () => {
		expect(selectLessonComplete(store.getState())).toBe(false);
		for (let i = 1; i < LESSON_STEPS.length; i++) {
			store.getState().continueLesson();
		}
		expect(selectLessonComplete(store.getState())).toBe(true);
	});

	it("records that the lesson was completed on reaching the last step", () => {
		for (let i = 1; i < LESSON_STEPS.length - 1; i++) {
			store.getState().continueLesson();
		}
		expect(store.getState().lessonCompleted).toBe(false);
		store.getState().continueLesson();
		expect(store.getState().lessonCompleted).toBe(true);
	});

	it("shows the step for a topic again, to brush up", () => {
		for (let i = 0; i < 5; i++) store.getState().continueLesson();
		store.getState().reviewTopic("atmosphere");
		const { thread, stepIndex, view } = store.getState();
		expect(thread.at(-1)).toMatchObject({ kind: "lesson", stepId: "rocky" });
		expect(thread).toHaveLength(7);
		expect(stepIndex).toBe(5);
		expect(view.mode).toBe("orbit");
		expect(view.highlighted).toEqual(["mercury", "venus", "earth", "mars"]);
	});
});

describe("askQuestion", () => {
	it("posts the question and streams the tutor's reply into the thread", async () => {
		const tutor = scriptedTutor([
			text("Rusty "),
			text("dust."),
			done("end_turn", { type: "text" }),
		]);
		const store = createAppStore(tutor);

		const asked = store.getState().askQuestion("  Why is Mars red?  ");
		expect(store.getState().asking).toBe(true);
		expect(store.getState().thread.slice(1)).toEqual([
			{ id: "item-1", kind: "user", text: "Why is Mars red?" },
			{ id: "item-2", kind: "tutor", text: "", status: "streaming" },
		]);

		await asked;
		expect(store.getState().asking).toBe(false);
		expect(lastItem(store)).toEqual({
			id: "item-2",
			kind: "tutor",
			text: "Rusty dust.",
			status: "done",
		});
	});

	it("tells the tutor the lesson step and what the diagram shows", async () => {
		const tutor = scriptedTutor(answer("Because."));
		const store = createAppStore(tutor);
		store.getState().continueLesson();
		store.getState().continueLesson();

		await store.getState().askQuestion("Why is Venus hotter than Mercury?");

		expect(tutor.requests[0]).toEqual([
			{
				role: "user",
				content:
					'<app_state>\nLesson step: 3 of 8, "The rocky planets"\nDiagram: orbit view; highlighting Mercury, Venus, Earth, Mars; callout on Venus: "The hottest planet, even though Mercury is closer to the Sun."\n</app_state>\n\nWhy is Venus hotter than Mercury?',
			},
		]);
	});

	it("runs the tutor's tool calls, reports the results, and continues the reply", async () => {
		const toolTurn = [
			{ type: "thinking", signature: "sig" },
			{ type: "tool_use", id: "tu_1" },
			{ type: "tool_use", id: "tu_2" },
		];
		const tutor = scriptedTutor(
			[
				text("Let's look."),
				{
					type: "tool_use",
					id: "tu_1",
					name: "set_view",
					input: { mode: "sizes", sort_by: "temperature" },
				},
				{
					type: "tool_use",
					id: "tu_2",
					name: "show_tooltip",
					input: { body: "venus", text: "464 °C" },
				},
				done("tool_use", ...toolTurn),
			],
			answer("Venus is the hottest."),
		);
		const store = createAppStore(tutor);

		await store.getState().askQuestion("Which planet is hottest?");

		expect(store.getState().view).toMatchObject({
			mode: "sizes",
			sortBy: "temperature",
			tooltip: { body: "venus", text: "464 °C" },
		});
		expect(lastItem(store)).toMatchObject({
			text: "Let's look.\n\nVenus is the hottest.",
			status: "done",
		});

		// The second request replays the tutor's turn untouched, followed by
		// both tool results in one user message.
		const second = tutor.requests[1] ?? [];
		expect(second).toHaveLength(3);
		expect(second[1]).toEqual({ role: "assistant", content: toolTurn });
		expect(second[2]).toEqual({
			role: "user",
			content: [
				{
					type: "tool_result",
					tool_use_id: "tu_1",
					content:
						"Done. The diagram now shows: sizes view, ordered by temperature",
				},
				{
					type: "tool_result",
					tool_use_id: "tu_2",
					content:
						'Done. The diagram now shows: sizes view, ordered by temperature; callout on Venus: "464 °C"',
				},
			],
		});
		expect(store.getState().tutorHistory).toHaveLength(4);
	});

	it("reports an invalid tool call back to the tutor without changing the diagram", async () => {
		const tutor = scriptedTutor(
			[
				{
					type: "tool_use",
					id: "tu_1",
					name: "focus_body",
					input: { body: "pluto" },
				},
				done("tool_use", { type: "tool_use" }),
			],
			answer("Pluto isn't in this diagram."),
		);
		const store = createAppStore(tutor);
		const viewBefore = store.getState().view;

		await store.getState().askQuestion("Show me Pluto");

		expect(store.getState().view).toBe(viewBefore);
		expect(tutor.requests[1]?.[2]?.content).toMatchObject([
			{ tool_use_id: "tu_1", is_error: true },
		]);
		expect(lastItem(store)).toMatchObject({
			text: "Pluto isn't in this diagram.",
			status: "done",
		});
	});

	it("says so when the tutor only changed the diagram", async () => {
		const tutor = scriptedTutor(
			[
				{ type: "tool_use", id: "tu_1", name: "reset_view", input: {} },
				done("tool_use", { type: "tool_use" }),
			],
			[done("end_turn")],
		);
		const store = createAppStore(tutor);
		await store.getState().askQuestion("Reset the diagram");
		expect(lastItem(store)).toMatchObject({
			text: "I've updated the diagram on the left.",
			status: "done",
		});
	});

	it("stops after a bounded number of tool rounds", async () => {
		const loop: ChatEvent[] = [
			{ type: "tool_use", id: "tu", name: "reset_view", input: {} },
			done("tool_use", { type: "tool_use" }),
		];
		const tutor = scriptedTutor(loop, loop, loop, loop, loop, loop);
		const store = createAppStore(tutor);
		await store.getState().askQuestion("Loop forever");
		expect(tutor.requests).toHaveLength(4);
		expect(lastItem(store)).toMatchObject({ status: "done" });
	});

	it("carries the conversation into the next question", async () => {
		const tutor = scriptedTutor(answer("Rust."), answer("Much colder."));
		const store = createAppStore(tutor);
		await store.getState().askQuestion("Why is Mars red?");
		await store.getState().askQuestion("Is it cold?");
		expect(tutor.requests[1]).toHaveLength(3);
		expect(tutor.requests[1]?.[1]?.role).toBe("assistant");
		expect(store.getState().tutorHistory).toHaveLength(4);
	});

	it("starts a fresh conversation once the history is very long", async () => {
		const tutor = scriptedTutor(answer("Hello again."));
		const store = createAppStore(tutor);
		store.setState({
			tutorHistory: Array(HISTORY_RESTART_AT).fill({
				role: "user",
				content: "x",
			}),
		});
		await store.getState().askQuestion("Still there?");
		expect(tutor.requests[0]).toHaveLength(1);
		expect(store.getState().tutorHistory).toHaveLength(2);
	});

	it("shows an error and forgets the failed turn", async () => {
		const tutor = scriptedTutor(
			[
				text("Mars is"),
				{
					type: "error",
					kind: "busy",
					message: "The tutor is busy right now.",
				},
			],
			answer("Rust."),
		);
		const store = createAppStore(tutor);

		await store.getState().askQuestion("Why is Mars red?");
		expect(lastItem(store)).toMatchObject({
			text: "Mars is\n\nThe tutor is busy right now.",
			status: "error",
		});
		expect(store.getState().tutorHistory).toEqual([]);
		expect(store.getState().asking).toBe(false);

		await store.getState().askQuestion("Why is Mars red?");
		expect(tutor.requests[1]).toHaveLength(1);
		expect(lastItem(store)).toMatchObject({ text: "Rust.", status: "done" });
	});

	it("treats a stream that ends without finishing as an error", async () => {
		const store = createAppStore(scriptedTutor([text("Mars")]));
		await store.getState().askQuestion("Why is Mars red?");
		expect(lastItem(store)).toMatchObject({ status: "error" });
	});

	it("shows a friendly message if the model declines", async () => {
		const store = createAppStore(scriptedTutor([done("refusal")]));
		await store.getState().askQuestion("Something odd");
		expect(lastItem(store)).toMatchObject({ status: "done" });
		expect((lastItem(store) as { text: string }).text).toContain(
			"I can't help with that one",
		);
	});

	it("ignores an empty question, and a second question while one is running", async () => {
		const tutor = scriptedTutor(answer("One."), answer("Two."));
		const store = createAppStore(tutor);
		await store.getState().askQuestion("   ");
		expect(store.getState().thread).toHaveLength(1);

		const first = store.getState().askQuestion("First?");
		await store.getState().askQuestion("Second?");
		await first;
		expect(tutor.requests).toHaveLength(1);
		expect(store.getState().thread).toHaveLength(3);
	});

	it("does not move the lesson on", async () => {
		const store = createAppStore(scriptedTutor(answer("Rust.")));
		await store.getState().askQuestion("Why is Mars red?");
		expect(store.getState().stepIndex).toBe(0);
	});
});
