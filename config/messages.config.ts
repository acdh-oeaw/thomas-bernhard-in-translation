import { defaultLocale, locales } from "./i18n.config.ts";

/** Messages are extracted from source code by `next dev`, `next build`, and `pnpm run i18n:check`. */
export const messages = {
	format: "po" as const,
	locales,
	path: "./messages",
	sourceLocale: defaultLocale,
};

export const srcPath = ["./app", "./components", "./lib"];
