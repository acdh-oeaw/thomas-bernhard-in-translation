import { notFound } from "next/navigation";

import { getWorks } from "@/lib/data";
import { isValidCategory } from "@/lib/model";

import { WorksPage } from "./WorksPage";

interface RefinedWorksPageProps {
	params: Promise<{
		category: string;
		id: string;
	}>;
}

export default async function RefinedWorksPage(props: RefinedWorksPageProps) {
	const { category, id } = await props.params;

	if (!isValidCategory(category)) {
		notFound();
	}

	const works = await getWorks(category);
	if (!Object.hasOwn(works, id)) {
		notFound();
	}
	return <WorksPage category={category} works={works} />;
}
