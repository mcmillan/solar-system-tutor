import {
	createStore,
	type StoreApi,
	useStore as useZustandStore,
} from "zustand";
import { type StreamChat, streamChat } from "../api/chat.ts";
import { createSessionSlice, type SessionSlice } from "./sessionSlice.ts";
import { createViewSlice, type ViewSlice } from "./viewSlice.ts";

/** The app's single store, composed from slices. */
export type Store = ViewSlice & SessionSlice;
export type AppStore = StoreApi<Store>;

/** What the store needs from the outside world. Tests supply fakes. */
export type StoreDependencies = { streamChat: StreamChat };

/** Builds a fresh store. The app uses one; each test makes its own. */
export function createAppStore(
	dependencies: StoreDependencies = { streamChat },
): AppStore {
	return createStore<Store>()((...args) => ({
		...createViewSlice(...args),
		...createSessionSlice(dependencies.streamChat)(...args),
	}));
}

/**
 * The app's store. Import this directly for code that runs outside React's
 * render cycle (the frame loop, pointer handlers) and needs the latest state
 * without subscribing a component to it.
 */
export const store = createAppStore();

/**
 * Subscribes a component to part of the store. Select narrowly, e.g.
 * `useStore((s) => s.view.mode)`, so it re-renders only when that changes.
 */
export function useStore<T>(selector: (state: Store) => T): T {
	return useZustandStore(store, selector);
}
