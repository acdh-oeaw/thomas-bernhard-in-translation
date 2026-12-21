import type { ReactNode } from "react";

import type { SearchParams } from "@/lib/search/params";

import { LanguagesPage } from "./languages-page";

interface UnrefinedLanguagesPageProps {
	searchParams: Promise<SearchParams>;
}

export default async function UnrefinedLanguagesPage(
	props: UnrefinedLanguagesPageProps,
): Promise<ReactNode> {
	return <LanguagesPage searchParams={await props.searchParams} />;
}
