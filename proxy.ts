import createI18nMiddleware from "next-intl/middleware";
import type { ProxyConfig } from "next/server";

import { routing } from "@/config/i18n.config";

const i18nMiddleware = createI18nMiddleware(routing);

export const proxy = i18nMiddleware;

export const config: ProxyConfig = {
	matcher: [
		"/",
		/**
		 * Next.js does not support arbitrary expressions for `matcher`.
		 *
		 * @see https://github.com/vercel/next.js/issues/56398
		 */
		"/(de|en)/:path*",
	],
};
