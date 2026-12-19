"use client";

import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { I18nProvider, RouterProvider } from "react-aria-components";

import { type Locale, timeZone } from "@/config/i18n.config";
import { useRouter } from "@/lib/navigation";

interface ProvidersProps {
	children: ReactNode;
	locale: Locale;
	messages: Partial<Messages>;
}

export function Providers(props: ProvidersProps): ReactNode {
	const { children, locale, messages } = props;

	return (
		<NextIntlClientProvider locale={locale} messages={messages} timeZone={timeZone}>
			<AriaProviders locale={locale}>{children}</AriaProviders>
		</NextIntlClientProvider>
	);
}

interface AriaProvidersProps {
	children: ReactNode;
	locale: Locale;
}

/** The localised `useRouter` must be called below `NextIntlClientProvider`. */
function AriaProviders(props: AriaProvidersProps): ReactNode {
	const { children, locale } = props;

	const router = useRouter();

	return (
		<RouterProvider navigate={router.push}>
			<I18nProvider locale={locale}>{children}</I18nProvider>
		</RouterProvider>
	);
}
