import { defineConfig } from "vite";

/**
 * Bundles the Netlify Function (functions/api.ts) and everything it imports
 * into a single file. Netlify's own bundler leaves workspace packages as
 * external imports, and the shared package is TypeScript source, which the
 * function runtime cannot load.
 */
export default defineConfig({
	build: {
		ssr: "functions/api.ts",
		outDir: "dist/functions",
		emptyOutDir: true,
		target: "node22",
		rollupOptions: { output: { entryFileNames: "api.mjs" } },
	},
	ssr: { noExternal: true },
});
