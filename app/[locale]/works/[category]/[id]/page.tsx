import type { ReactNode } from "react";

import type { SearchParams } from "@/lib/search/params";

import { WorksPage } from "../works-page";

interface RefinedWorksPageProps {
	params: Promise<{
		category: string;
		id: string;
	}>;
	searchParams: Promise<SearchParams>;
}

export default async function RefinedWorksPage(props: RefinedWorksPageProps): Promise<ReactNode> {
	const { category, id } = await props.params;

	return <WorksPage category={category} id={id} searchParams={await props.searchParams} />;
}
