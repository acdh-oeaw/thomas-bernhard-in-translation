import { getExtracted } from "next-intl/server";
import type { ReactNode } from "react";

import { MainContent } from "@/components/main-content";
import { FilterMenu } from "@/components/search/filter-menu";
import { Results } from "@/components/search/results";
import { getLanguageLabels } from "@/lib/get-language-labels";
import { createSearchHref, getSearchState, type SearchParams } from "@/lib/search/params";
import { type FacetOption, getRange, search } from "@/lib/search/search";

interface SearchPageProps {
	searchParams: Promise<SearchParams>;
}

const pathname = "/search";

const maxFacetOptions = 25;

export default async function SearchPage(props: SearchPageProps): Promise<ReactNode> {
	const { searchParams } = props;

	const t = await getExtracted();
	const languageLabels = await getLanguageLabels();

	const state = getSearchState(await searchParams, ["work", "language", "translator"]);
	const { language, translator, work } = state.filters;

	const { facets, publications, total } = await search({
		facets: ["contains.work.short_title", "language", "contains.translators.name"],
		filters: {
			"contains.work.short_title": work,
			language,
			"contains.translators.name": translator,
		},
		maxFacetOptions,
		query: state.query,
		sortBy: state.sort,
		...getRange(state),
	});

	/** The selected option comes first, and selecting it again resets the filter. */
	function createItems(
		name: "language" | "translator" | "work",
		options: Array<FacetOption>,
		getLabel?: (value: string) => string,
	) {
		const selected = state.filters[name];

		const items = options
			.filter(({ value }) => {
				return value !== selected;
			})
			.sort((a, b) => {
				return b.count - a.count || a.value.localeCompare(b.value);
			});

		if (selected != null) {
			/**
			 * There may be no option for the selected value, when it has no results for the current query,
			 * or is not among the most frequent ones.
			 */
			const option = options.find(({ value }) => {
				return value === selected;
			});

			items.unshift(option ?? { count: total, value: selected });
		}

		return items.slice(0, maxFacetOptions).map(({ count, value }) => {
			return {
				count,
				href: createSearchHref(pathname, state, {
					filters: { ...state.filters, [name]: value === selected ? undefined : value },
				}),
				id: value,
				label: getLabel?.(value) ?? value,
			};
		});
	}

	return (
		<MainContent>
			<div className="grid h-full grid-cols-[25%_75%] gap-6 px-2">
				<div className="relative h-full">
					<div className="absolute size-full overflow-y-auto px-2">
						<FilterMenu
							items={createItems("work", facets["contains.work.short_title"])}
							label={t({ id: "filter.work", message: "works" })}
							selectedId={work}
						/>
						<FilterMenu
							className="lowercase"
							items={createItems("language", facets.language, (value) => {
								return languageLabels[value] ?? value;
							})}
							label={t({ id: "filter.language", message: "languages" })}
							selectedId={language}
						/>
						<FilterMenu
							items={createItems("translator", facets["contains.translators.name"])}
							label={t({ id: "filter.translator", message: "translators" })}
							selectedId={translator}
						/>
					</div>
				</div>
				<Results pathname={pathname} publications={publications} state={state} total={total} />
			</div>
		</MainContent>
	);
}
