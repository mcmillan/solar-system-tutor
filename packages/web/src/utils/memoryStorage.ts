/** The subset of the Web Storage API that the store's persistence uses. */
export type KeyValueStorage = Pick<
	Storage,
	"getItem" | "setItem" | "removeItem"
>;

/** Storage that lives only as long as the page: for tests, and as a fallback. */
export function createMemoryStorage(): KeyValueStorage {
	const items = new Map<string, string>();
	return {
		getItem: (key) => items.get(key) ?? null,
		setItem: (key, value) => {
			items.set(key, value);
		},
		removeItem: (key) => {
			items.delete(key);
		},
	};
}

/**
 * The browser's localStorage, or in-memory storage where it is missing or
 * blocked (some private browsing modes throw on access).
 */
export function browserStorage(): KeyValueStorage {
	try {
		const probe = "__storage_probe__";
		globalThis.localStorage.setItem(probe, probe);
		globalThis.localStorage.removeItem(probe);
		return globalThis.localStorage;
	} catch {
		return createMemoryStorage();
	}
}
