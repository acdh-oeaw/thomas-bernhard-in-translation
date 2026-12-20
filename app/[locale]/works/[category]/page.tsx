import type { ReactNode } from "react";

import type { SearchParams } from "@/lib/search/params";

import { WorksPage } from "./works-page";

interface UnrefinedWorksPageProps {
	params: Promise<{
		category: string;
	}>;
	searchParams: Promise<SearchParams>;
}

export default async function UnrefinedWorksPage(
	props: UnrefinedWorksPageProps,
): Promise<ReactNode> {
	const { category } = await props.params;

	return <WorksPage category={category} searchParams={await props.searchParams} />;
}
