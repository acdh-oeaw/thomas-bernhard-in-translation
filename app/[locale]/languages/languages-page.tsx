import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { MainContent } from "@/components/main-content";
import { FilterList } from "@/components/search/filter-list";
import { Results } from "@/components/search/results";
import { getLanguageLabel } from "@/lib/get-language-label";
import { createSearchHref, getSearchState, type SearchParams } from "@/lib/search/params";
import { getRange, search } from "@/lib/search/search";

interface LanguagesPageProps {
	language?: string;
	searchParams: SearchParams;
}

export async function LanguagesPage(props: LanguagesPageProps): Promise<ReactNode> {
	const { language, searchParams } = props;

	const t = await getTranslations("LanguagesPage");
	const ti = await getTranslations("InstantSearch");
	const tl = await getTranslations("Languages");

	const state = getSearchState(searchParams);

	const { facets, publications, total } = await search({
		facets: ["language"],
		filters: { language },
		query: state.query,
		sortBy: state.sort,
		...getRange(state),
	});

	const items = facets.language
		.map(({ value }) => {
			return {
				href: createSearchHref(`/languages/${value}`, state),
				id: value,
				label: getLanguageLabel(tl, value),
			};
		})
		.sort((a, b) => {
			return a.label.localeCompare(b.label);
		});

	return (
		<MainContent>
			<div className="grid h-full grid-cols-[25%_75%] gap-6 px-2">
				<div className="relative h-full">
					<FilterList
						all={{ href: createSearchHref("/languages", state), label: t("all languages") }}
						className="lowercase"
						id="languages"
						items={items}
						label={ti("filter_by.language")}
						selectedId={language}
					/>
				</div>
				<Results
					pathname={language != null ? `/languages/${language}` : "/languages"}
					publications={publications}
					state={state}
					total={total}
				/>
			</div>
		</MainContent>
	);
}
