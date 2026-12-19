import "server-only";

import { getRequestConfig } from "next-intl/server";

import { defaultLocale, isValidLocale, timeZone } from "@/config/i18n.config";

export default getRequestConfig(async ({ requestLocale }) => {
	const requestedLocale = await requestLocale;
	const locale =
		requestedLocale != null && isValidLocale(requestedLocale) ? requestedLocale : defaultLocale;

	const _messages = await import(`@/messages/${locale}.json`);

	const _metadata = await import(`@/content/${locale}/metadata/index.json`);

	const messages = { metadata: _metadata.default, ..._messages.default } as Messages;

	return {
		locale,
		messages,
		timeZone,
	};
});
