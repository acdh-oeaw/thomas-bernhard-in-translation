import type { useTranslations } from "next-intl";

type Language = keyof Messages["Languages"];

/**
 * Language codes are provided by the search index, so there may not be a translation for every one.
 */
export function getLanguageLabel(
	t: ReturnType<typeof useTranslations<"Languages">>,
	code: string,
): string {
	const language = code as Language;

	return t.has(language) ? t(language) : code;
}
