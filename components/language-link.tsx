import { getLanguageLabels } from "@/lib/get-language-labels";

import { AppLink } from "./app-link";

interface LanguageLinkProps {
	language: string;
}

export async function LanguageLink(props: LanguageLinkProps) {
	const languageLabels = await getLanguageLabels();
	return (
		<AppLink className="lowercase" href={`/languages/${props.language}`}>
			{languageLabels[props.language] ?? props.language}
		</AppLink>
	);
}
