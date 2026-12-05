import {
	createStore,
	type StateCreator,
	type StoreApi,
	useStore as useZustandStore,
} from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { type StreamChat, streamChat } from "../api/chat.ts";
import {
	browserStorage,
	createMemoryStorage,
	type KeyValueStorage,
} from "../utils/memoryStorage.ts";
import type { Rng } from "../utils/random.ts";
import {
	createProgressSlice,
	type PersistedProgress,
	type ProgressSlice,
} from "./progressSlice.ts";
import { createQuizSlice, type QuizSlice } from "./quizSlice.ts";
import { createSessionSlice, type SessionSlice } from "./sessionSlice.ts";
import { createViewSlice, type ViewSlice } from "./viewSlice.ts";

/** The app's single store, composed from slices. */
export type Store = ViewSlice & SessionSlice & QuizSlice & ProgressSlice;
export type AppStore = StoreApi<Store>;

/** The signature every slice is written against. */
export type SliceCreator<Slice> = StateCreator<
	Store,
	[["zustand/persist", unknown]],
	[],
	Slice
>;

/** What the store needs from the outside world. Tests supply fakes. */
export type StoreDependencies = {
	streamChat: StreamChat;
	/** Source of randomness for choosing and shuffling quiz questions. */
	rng: Rng;
	now: () => Date;
	/** Where progress is saved between visits. */
	storage: KeyValueStorage;
};

const STORAGE_KEY = "solar-system-tutor";
/** Bump when the saved shape changes, and add a `migrate` step. */
const STORAGE_VERSION = 1;

/**
 * Builds a fresh store. The app uses one; each test makes its own, which by
 * default calls no server and saves nothing beyond the test.
 */
export function createAppStore(
	dependencies: Partial<StoreDependencies> = {},
): AppStore {
	const {
		streamChat: chat = async function* () {},
		rng = Math.random,
		now = () => new Date(),
		storage = createMemoryStorage(),
	} = dependencies;

	const store = createStore<Store>()(
		persist(
			(...args) => ({
				...createViewSlice(...args),
				...createSessionSlice(chat)(...args),
				...createQuizSlice(rng, now)(...args),
				...createProgressSlice(...args),
			}),
			{
				name: STORAGE_KEY,
				version: STORAGE_VERSION,
				storage: createJSONStorage(() => storage),
				// Only progress is saved. The thread, the diagram and any quiz in
				// progress start afresh on each visit.
				partialize: (state): PersistedProgress => ({
					lessonCompleted: state.lessonCompleted,
					attempts: state.attempts,
				}),
			},
		),
	);

	// Saved progress has been read by now, as the storage is synchronous.
	store.getState().restoreSession();
	return store;
}

/**
 * The app's store. Import this directly for code that runs outside React's
 * render cycle (the frame loop, pointer handlers) and needs the latest state
 * without subscribing a component to it.
 */
export const store = createAppStore({ streamChat, storage: browserStorage() });

/**
 * Subscribes a component to part of the store. Select narrowly, e.g.
 * `useStore((s) => s.view.mode)`, so it re-renders only when that changes.
 */
export function useStore<T>(selector: (state: Store) => T): T {
	return useZustandStore(store, selector);
}

// In development, an edit to the store or anything it imports would otherwise
// be hot-swapped in as a second store. Components would move to the new one
// while code holding the old one (the diagram's frame loop) carried on with
// stale state, leaving the two out of step. The state is lost on such an
// edit either way, so reload the page and keep a single store.
if (import.meta.hot) {
	import.meta.hot.accept(() => window.location.reload());
}
