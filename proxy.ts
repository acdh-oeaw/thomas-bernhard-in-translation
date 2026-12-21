import createI18nMiddleware from "next-intl/middleware";
import type { ProxyConfig } from "next/server";

import { routing } from "@/config/i18n.config";

const i18nMiddleware = createI18nMiddleware(routing);

export const proxy = i18nMiddleware;

export const config: ProxyConfig = {
	matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
