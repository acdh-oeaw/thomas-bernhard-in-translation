import { useTranslations } from "next-intl";

import { getLanguageLabel } from "@/lib/get-language-label";

import { AppLink } from "./app-link";

interface LanguageLinkProps {
	language: string;
}

export function LanguageLink(props: LanguageLinkProps) {
	const t = useTranslations("Languages");
	return (
		<AppLink className="lowercase" href={`/languages/${props.language}`}>
			{getLanguageLabel(t, props.language)}
		</AppLink>
	);
}
