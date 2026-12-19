import "tailwindcss/tailwind.css";
import "@/styles/index.css";

import { pick } from "@acdh-oeaw/lib";
import { cn } from "@acdh-oeaw/style-variants";
import type { Metadata, ResolvingMetadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { jsonLdScriptProps } from "react-schemaorg";

import { Providers } from "@/app/[locale]/providers";
import { AppFooter } from "@/components/app-footer";
import { AppHeader } from "@/components/app-header";
import { AppLayout } from "@/components/app-layout";
import { id } from "@/components/main-content";
import { SkipLink } from "@/components/skip-link";
import { TailwindIndicator } from "@/components/tailwind-indicator";
import { env } from "@/config/env.config";
import { type Locale, locales } from "@/config/i18n.config";
import { AnalyticsScript } from "@/lib/analytics-script";
import { ColorSchemeScript } from "@/lib/color-scheme-script";
import * as fonts from "@/lib/fonts";

interface LocaleLayoutProps {
	children: ReactNode;
}

export const dynamicParams = false;

export const viewport: Viewport = {
	colorScheme: "light dark",
	initialScale: 1,
	width: "device-width",
};

export function generateStaticParams(): Array<{ locale: Locale }> {
	return locales.map((locale) => {
		return { locale };
	});
}

export async function generateMetadata(
	_props: Omit<LocaleLayoutProps, "children">,
	_parent: ResolvingMetadata,
): Promise<Metadata> {
	const locale = await getLocale();
	const meta = await getTranslations("metadata");

	const metadata: Metadata = {
		metadataBase: new URL(env.NEXT_PUBLIC_APP_BASE_URL),
		alternates: {
			canonical: "./",
		},
		title: {
			default: meta("title"),
			template: ["%s", meta("title")].join(" | "),
		},
		description: meta("description"),
		openGraph: {
			title: meta("title"),
			description: meta("description"),
			url: "./",
			siteName: meta("title"),
			locale,
			type: "website",
		},
		twitter: {
			card: "summary_large_image",
			creator: meta("twitter.creator"),
			site: meta("twitter.site"),
		},
		verification: {
			google: env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
		},
	};

	return metadata;
}

export default async function LocaleLayout(props: LocaleLayoutProps): Promise<ReactNode> {
	const { children } = props;

	const locale = await getLocale();
	const t = await getTranslations("LocaleLayout");
	const meta = await getTranslations("metadata");
	const messages = await getMessages();

	return (
		<html
			className={cn(fonts.body.variable, fonts.heading.variable)}
			lang={locale}
			/**
			 * Suppressing hydration warning because we add `data-ui-color-scheme` before first paint.
			 */
			suppressHydrationWarning={true}
		>
			<body>
				{/* @see https://nextjs.org/docs/app/building-your-application/optimizing/metadata#json-ld */}
				<script
					{...jsonLdScriptProps({
						"@context": "https://schema.org",
						"@type": "WebSite",
						name: meta("title"),
						description: meta("description"),
					})}
				/>

				<ColorSchemeScript />

				<NextIntlClientProvider
					messages={pick(messages, [
						"AppHeader",
						"BernhardCategories",
						"Error",
						"InlineList",
						"InstantSearch",
						"Languages",
						"LanguagesPage",
						"Loading",
						"PublicationCover",
						"SearchPage",
						"TranslatorsPage",
					])}
				>
					<Providers locale={locale}>
						<AnalyticsScript
							baseUrl={env.NEXT_PUBLIC_MATOMO_BASE_URL}
							id={env.NEXT_PUBLIC_MATOMO_ID}
						/>

						<SkipLink targetId={id}>{t("skip-to-main-content")}</SkipLink>

						<AppLayout>
							<AppHeader />
							{children}
							<AppFooter />
						</AppLayout>
					</Providers>
				</NextIntlClientProvider>

				<TailwindIndicator />
			</body>
		</html>
	);
}
