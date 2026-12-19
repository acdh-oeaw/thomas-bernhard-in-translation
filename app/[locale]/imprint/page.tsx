import { HttpError, request } from "@acdh-oeaw/lib";
import type { Metadata, ResolvingMetadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { MainContent } from "@/components/main-content";
import { PageTitle } from "@/components/ui/page-title";
import type { Locale } from "@/config/i18n.config";
import { createImprintUrl } from "@/config/imprint.config";

export async function generateMetadata(
	_props: Record<string, never>,
	_parent: ResolvingMetadata,
): Promise<Metadata> {
	const t = await getTranslations("ImprintPage");

	const metadata: Metadata = {
		title: t("meta.title"),
	};

	return metadata;
}

export default async function ImprintPage(): Promise<ReactNode> {
	const locale = await getLocale();
	const t = await getTranslations("ImprintPage");

	return (
		<MainContent className="container mx-auto prose w-full max-w-(--breakpoint-md) py-8">
			<ImprintPageContent locale={locale} title={t("title")} />
		</MainContent>
	);
}

interface ImprintPageContentProps {
	locale: Locale;
	title: string;
}

async function ImprintPageContent(props: ImprintPageContentProps): Promise<ReactNode> {
	const { locale, title } = props;

	const html = await getImprintHtml(locale);

	return (
		<div className="mx-auto prose w-full max-w-(--breakpoint-md)">
			<PageTitle>{title}</PageTitle>
			<div dangerouslySetInnerHTML={{ __html: html }} />
		</div>
	);
}

async function getImprintHtml(locale: Locale): Promise<string> {
	try {
		const url = createImprintUrl(locale);
		const html = await request(url, { responseType: "text" });

		return html as string;
	} catch (error) {
		if (error instanceof HttpError && error.response.status === 404) {
			notFound();
		}

		throw error;
	}
}
