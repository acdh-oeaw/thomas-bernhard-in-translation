import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { LanguagesPage } from "../languages-page";

interface RefinedLanguagesPageProps {
	params: Promise<{
		language: string;
	}>;
}

export default async function RefinedLanguagesPage(
	props: RefinedLanguagesPageProps,
): Promise<ReactNode> {
	const { language } = await props.params;

	const messages = await getMessages();

	if (!Object.hasOwn(messages.Languages, language)) {
		notFound();
	}

	return <LanguagesPage />;
}
