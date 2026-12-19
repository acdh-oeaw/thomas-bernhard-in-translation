import { defineRouting } from "next-intl/routing";

export const locales = ["de", "en"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

export const routing = defineRouting({
	defaultLocale,
	localePrefix: "always",
	locales,
});
