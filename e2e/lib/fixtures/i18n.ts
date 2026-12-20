import type { Page } from "@playwright/test";
import { createFormatter, createTranslator } from "next-intl";

import { defaultLocale } from "@/config/i18n.config";

export interface I18n {
	/** Only includes metadata. Other messages have generated ids, so tests should use the visible text. */
	t: ReturnType<typeof createTranslator<Messages>>;
	format: ReturnType<typeof createFormatter>;
}

export async function createI18n(_page: Page, locale = defaultLocale): Promise<I18n> {
	const _metadata = await import(`@/content/${locale}/metadata/index.json`, {
		with: { type: "json" },
	});

	const messages = { metadata: _metadata.default } as Messages;

	return {
		t: createTranslator({ locale, messages }),
		format: createFormatter({ locale }),
	};
}

export type WithI18n<T> = T & { i18n: I18n };
