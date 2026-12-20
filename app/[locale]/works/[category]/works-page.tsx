import { getExtracted } from "next-intl/server";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { MainContent } from "@/components/main-content";
import { FilterList } from "@/components/search/filter-list";
import { FilterSelect } from "@/components/search/filter-select";
import { Results } from "@/components/search/results";
import { getWorks } from "@/lib/data";
import { getCategoryLabels } from "@/lib/get-category-labels";
import { getLanguageLabels } from "@/lib/get-language-labels";
import { isValidCategory } from "@/lib/model";
import { createSearchHref, getSearchState, type SearchParams } from "@/lib/search/params";
import { getRange, search } from "@/lib/search/search";

interface WorksPageProps {
	category: string;
	id?: string;
	searchParams: SearchParams;
}

export async function WorksPage(props: WorksPageProps): Promise<ReactNode> {
	const { category, id, searchParams } = props;

	if (!isValidCategory(category) || (id != null && !/^\d+$/.test(id))) {
		notFound();
	}

	const state = getSearchState(searchParams, ["language"]);
	const { language } = state.filters;

	const [works, { facets, publications, total }] = await Promise.all([
		getWorks(category),
		search({
			facets: ["contains.work.id", "language"],
			filterBy: `contains.work.category:=${category}`,
			filters: { "contains.work.id": id, language },
			query: state.query,
			sortBy: state.sort,
			...getRange(state),
		}),
	]);

	if (id != null && !Object.hasOwn(works, id)) {
		notFound();
	}

	const t = await getExtracted();
	const categoryLabels = await getCategoryLabels();
	const languageLabels = await getLanguageLabels();

	const allPathname = `/works/${category}`;
	const pathname = id != null ? `${allPathname}/${id}` : allPathname;

	const workItems = facets["contains.work.id"]
		/**
		 * Publications which contain works of this category can also contain works of other categories,
		 * which are included in the filter options.
		 */
		.filter(({ value }) => {
			return Object.hasOwn(works, value);
		})
		.map(({ value }) => {
			return {
				href: createSearchHref(`${allPathname}/${value}`, state),
				id: value,
				label: works[Number(value)]!.short_title,
			};
		})
		.sort((a, b) => {
			return a.label.localeCompare(b.label);
		});

	const languageItems = facets.language
		.map(({ count, value }) => {
			return {
				href: createSearchHref(pathname, state, { filters: { language: value } }),
				id: value,
				label: `${(languageLabels[value] ?? value).toLowerCase()} (${String(count)})`,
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
						all={{ href: createSearchHref(allPathname, state), label: categoryLabels[category] }}
						id={allPathname}
						items={workItems}
						label={t({ id: "filter.work", message: "works" })}
						selectedId={id}
					/>
				</div>
				<Results pathname={pathname} publications={publications} state={state} total={total}>
					<FilterSelect
						className="min-w-40"
						items={[
							{
								href: createSearchHref(pathname, state, { filters: {} }),
								id: "all",
								label: t("all languages"),
							},
							...languageItems,
						]}
						label={t("languages")}
						selectedId={language ?? "all"}
					/>
				</Results>
			</div>
		</MainContent>
	);
}
