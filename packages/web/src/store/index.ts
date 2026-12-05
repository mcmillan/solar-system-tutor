import { create } from "zustand";
import { createViewSlice, type ViewSlice } from "./viewSlice.ts";

/**
 * The app's single store, composed from slices. Components should subscribe
 * with narrow selectors, e.g. `useStore((s) => s.view.mode)`.
 */
export type Store = ViewSlice;

export const useStore = create<Store>()((...args) => ({
	...createViewSlice(...args),
}));
