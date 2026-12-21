import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { getLanguageLabels } from "@/lib/get-language-labels";
import type { SearchParams } from "@/lib/search/params";

import { LanguagesPage } from "../languages-page";

interface RefinedLanguagesPageProps {
	params: Promise<{
		language: string;
	}>;
	searchParams: Promise<SearchParams>;
}

export default async function RefinedLanguagesPage(
	props: RefinedLanguagesPageProps,
): Promise<ReactNode> {
	const { language } = await props.params;

	const languageLabels = await getLanguageLabels();

	if (!Object.hasOwn(languageLabels, language)) {
		notFound();
	}

	return <LanguagesPage language={language} searchParams={await props.searchParams} />;
}
