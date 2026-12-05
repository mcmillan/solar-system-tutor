import type { TopicId } from "@solar-system-tutor/shared";
import {
	type ChatEvent,
	type ChatMessage,
	describeView,
	formatUserTurn,
	toolCallToCommand,
} from "@solar-system-tutor/shared";
import type { StreamChat } from "../api/chat.ts";
import { LESSON_STEPS, type LessonStep } from "../content/lessonSteps.ts";
import { QUESTIONS_BY_ID } from "../content/questionBank.ts";
import {
	formatReviewRequest,
	reviewRequestLabel,
} from "../utils/quiz/reviewRequest.ts";
import type { SliceCreator, Store } from "./index.ts";
import { runViewCommands } from "./viewCommands.ts";

/** One entry in the conversation shown in the right-hand pane. */
export type ThreadItem =
	| { id: string; kind: "lesson"; stepId: string }
	| { id: string; kind: "user"; text: string }
	| {
			id: string;
			kind: "tutor";
			text: string;
			/** `streaming` until the reply is complete; `error` if it failed. */
			status: "streaming" | "done" | "error";
	  };

/** A thread item before the store has given it an id. */
type NewThreadItem = ThreadItem extends infer Item
	? Item extends ThreadItem
		? Omit<Item, "id">
		: never
	: never;

type ToolCall = ChatEvent & { type: "tool_use" };

export type SessionSlice = {
	thread: ThreadItem[];
	/** Index in LESSON_STEPS of the furthest step shown so far. */
	stepIndex: number;
	/**
	 * The conversation as the tutor sees it, in the Messages API's format. It
	 * only ever grows by appending, because the tutor's turns contain reasoning
	 * blocks that must be sent back exactly as they were received.
	 */
	tutorHistory: ChatMessage[];
	/** True while the tutor is answering; only one question runs at a time. */
	asking: boolean;

	/** Shows the next lesson step and sets up its view. No-op on the last step. */
	continueLesson: () => void;
	/**
	 * Returns to the lesson and has the tutor explain a topic afresh, in a
	 * different way from the lesson, addressing what the learner got wrong in
	 * their latest quiz. If the tutor cannot answer, the lesson step for the
	 * topic is shown again instead.
	 */
	reviewTopic: (topic: TopicId) => Promise<void>;
	/**
	 * Rebuilds the thread from saved progress after a reload: a learner who
	 * had finished the lesson returns to its end.
	 */
	restoreSession: () => void;
	/**
	 * Posts a question from the learner and streams the tutor's answer into
	 * the thread, running any diagram tools the tutor calls along the way.
	 */
	askQuestion: (text: string) => Promise<void>;
};

/**
 * Once the tutor's history reaches this many messages, the next question
 * starts a fresh one. Trimming old turns instead is not safe (see
 * `tutorHistory`), and this stays well under the server's limit.
 */
export const HISTORY_RESTART_AT = 50;

/** How many times the tutor may call tools and continue within one answer. */
const MAX_TOOL_ROUNDS = 4;

const REFUSAL_TEXT =
	"I can't help with that one. Is there something about the solar system you'd like to ask instead?";
const DIAGRAM_ONLY_TEXT = "I've updated the diagram on the left.";

const firstStep = LESSON_STEPS[0] as LessonStep;

/** The session as it is when the app is first opened. */
export const initialSession = (): Pick<
	SessionSlice,
	"thread" | "stepIndex" | "tutorHistory" | "asking"
> => ({
	// The lesson opens on its first step. That step's view is the initial
	// view, so there are no commands to run (a test checks this holds).
	thread: [{ id: "item-0", kind: "lesson", stepId: firstStep.id }],
	stepIndex: 0,
	tutorHistory: [],
	asking: false,
});

class TutorError extends Error {}

export const createSessionSlice =
	(streamChat: StreamChat): SliceCreator<SessionSlice> =>
	(set, get, store) => {
		const postItem = (item: NewThreadItem) => {
			const id = `item-${get().thread.length}`;
			set((state) => ({
				thread: [...state.thread, { ...item, id } as ThreadItem],
			}));
			return id;
		};

		const updateTutorItem = (
			id: string,
			change: (item: ThreadItem & { kind: "tutor" }) => Partial<ThreadItem>,
		) =>
			set((state) => ({
				thread: state.thread.map((item) =>
					item.id === id && item.kind === "tutor"
						? ({ ...item, ...change(item) } as ThreadItem)
						: item,
				),
			}));

		/** Runs one tool call against the diagram and reports the outcome. */
		const runTool = (call: ToolCall) => {
			try {
				runViewCommands(store, [toolCallToCommand(call.name, call.input)]);
				return {
					type: "tool_result",
					tool_use_id: call.id,
					content: `Done. The diagram now shows: ${describeView(get().view)}`,
				};
			} catch (error) {
				return {
					type: "tool_result",
					tool_use_id: call.id,
					is_error: true,
					content: `That call was not valid, so nothing changed: ${
						error instanceof Error ? error.message : String(error)
					}`,
				};
			}
		};

		/**
		 * Sends one message to the tutor and streams its answer into the thread,
		 * running any diagram tools it calls along the way. `shown` is what the
		 * learner sees as their message; `message` is what the tutor is sent.
		 * Resolves to whether the tutor answered.
		 */
		const runTutorTurn = async (
			shown: string,
			message: string,
		): Promise<boolean> => {
			const { stepIndex, tutorHistory } = get();
			const step = LESSON_STEPS[stepIndex] as LessonStep;
			const history =
				tutorHistory.length >= HISTORY_RESTART_AT ? [] : tutorHistory;

			postItem({ kind: "user", text: shown });
			const replyId = postItem({
				kind: "tutor",
				text: "",
				status: "streaming",
			});
			set({ asking: true });

			let messages: ChatMessage[] = [
				...history,
				{
					role: "user",
					content: formatUserTurn(message, {
						stepNumber: stepIndex + 1,
						stepCount: LESSON_STEPS.length,
						stepTitle: step.title,
						diagram: describeView(get().view),
					}),
				},
			];

			try {
				for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
					const calls: ToolCall[] = [];
					let done: (ChatEvent & { type: "done" }) | null = null;

					// Separate what the tutor says before and after using tools.
					updateTutorItem(replyId, (item) => ({
						text: item.text && round > 0 ? `${item.text}\n\n` : item.text,
					}));

					for await (const event of streamChat(messages)) {
						if (event.type === "text") {
							updateTutorItem(replyId, (item) => ({
								text: item.text + event.text,
							}));
						} else if (event.type === "tool_use") {
							calls.push(event);
						} else if (event.type === "done") {
							done = event;
						} else {
							throw new TutorError(event.message);
						}
					}
					if (!done) {
						throw new TutorError("The tutor's reply was cut off.");
					}

					messages = [
						...messages,
						{ role: "assistant", content: done.content },
					];

					if (done.stopReason === "refusal") {
						updateTutorItem(replyId, (item) => ({
							text: item.text.trim() || REFUSAL_TEXT,
						}));
					}
					if (done.stopReason !== "tool_use" || calls.length === 0) break;

					// All results go back together in a single user message.
					messages = [
						...messages,
						{ role: "user", content: calls.map(runTool) },
					];
				}

				updateTutorItem(replyId, (item) => ({
					text: item.text.trim() || DIAGRAM_ONLY_TEXT,
					status: "done",
				}));
				set({ tutorHistory: messages });
				return true;
			} catch (error) {
				// The history is left as it was, so the failed turn is forgotten
				// and the next question starts from a consistent conversation.
				const message =
					error instanceof TutorError
						? error.message
						: "Something went wrong while asking the tutor.";
				updateTutorItem(replyId, (item) => ({
					text: item.text.trim()
						? `${item.text.trim()}\n\n${message}`
						: message,
					status: "error",
				}));
				return false;
			} finally {
				set({ asking: false });
			}
		};

		return {
			...initialSession(),

			continueLesson: () => {
				const nextIndex = get().stepIndex + 1;
				const step = LESSON_STEPS[nextIndex];
				if (!step) return;
				set({ stepIndex: nextIndex });
				postItem({ kind: "lesson", stepId: step.id });
				runViewCommands(store, step.commands);
				if (nextIndex === LESSON_STEPS.length - 1) get().markLessonCompleted();
			},

			reviewTopic: async (topic) => {
				const { quiz, asking, attempts } = get();
				if (quiz || asking) return;
				const steps = LESSON_STEPS.filter((step) =>
					step.topics.includes(topic),
				);
				const missed = (attempts.at(-1)?.answers ?? []).filter(
					(answer) => answer.topic === topic && !answer.correct,
				);

				get().closeResults();
				const answered = await runTutorTurn(
					reviewRequestLabel(topic),
					formatReviewRequest(
						topic,
						missed,
						QUESTIONS_BY_ID,
						steps.map((step) => step.text),
					),
				);
				// Without the tutor, the lesson's own explanation is the next best.
				const [step] = steps;
				if (!answered && step) {
					postItem({ kind: "lesson", stepId: step.id });
					runViewCommands(store, step.commands);
				}
			},

			restoreSession: () => {
				if (!get().lessonCompleted) return;
				set({
					thread: LESSON_STEPS.map((step, index) => ({
						id: `item-${index}`,
						kind: "lesson",
						stepId: step.id,
					})),
					stepIndex: LESSON_STEPS.length - 1,
				});
			},

			askQuestion: async (text) => {
				const question = text.trim();
				if (!question || get().asking || get().quiz) return;
				await runTutorTurn(question, question);
			},
		};
	};

/** True once the learner has reached the final lesson step. */
export const selectLessonComplete = (state: Store) =>
	state.stepIndex >= LESSON_STEPS.length - 1;
