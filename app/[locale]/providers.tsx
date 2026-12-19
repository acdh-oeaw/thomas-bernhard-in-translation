"use client";

import type { ReactNode } from "react";
import { I18nProvider, RouterProvider } from "react-aria-components";

import type { Locale } from "@/config/i18n.config";
import { useRouter } from "@/lib/navigation";

interface ProvidersProps {
	children: ReactNode;
	locale: Locale;
}

export function Providers(props: ProvidersProps): ReactNode {
	const { children, locale } = props;

	const router = useRouter();

	return (
		<RouterProvider navigate={router.push}>
			<I18nProvider locale={locale}>{children}</I18nProvider>
		</RouterProvider>
	);
}
