import "server-only";

import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { notFound } from "next/navigation";
import * as rootParams from "next/root-params";

import { locales } from "@/config/i18n.config";

/**
 * Root params are not available in route handlers (like `manifest.ts` or `opengraph-image.tsx`), and
 * outside of the `[locale]` segment (like `global-not-found.tsx`), so these need to explicitly
 * provide a `locale`, e.g. `getTranslations({ locale, namespace })`.
 */
export default getRequestConfig(async (params) => {
	const locale = params.locale ?? (await rootParams.locale());

	if (!hasLocale(locales, locale)) {
		notFound();
	}

	const _messages = await import(`@/messages/${locale}.json`);

	const _metadata = await import(`@/content/${locale}/metadata/index.json`);

	const messages = { metadata: _metadata.default, ..._messages.default } as Messages;

	const timeZone = "UTC";

	return {
		locale,
		messages,
		timeZone,
	};
});
