import "server-only";

import { getRequestConfig } from "next-intl/server";
import { notFound } from "next/navigation";

import { isValidLocale } from "@/config/i18n.config";

// oxlint-disable-next-line typescript/no-deprecated
export default getRequestConfig(async ({ locale }) => {
	if (!isValidLocale(locale)) notFound();

	const _messages = await import(`@/messages/${locale}.json`);

	const _metadata = await import(`@/content/${locale}/metadata/index.json`);

	const messages = { metadata: _metadata.default, ..._messages.default } as IntlMessages;

	const timeZone = "UTC";

	return {
		messages,
		timeZone,
	};
});
