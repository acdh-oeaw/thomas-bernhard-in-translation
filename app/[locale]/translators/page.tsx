import { groupBy } from "@acdh-oeaw/lib";
import { getTranslations } from "next-intl/server";
import { Fragment, type ReactNode, Suspense } from "react";

import { LoadingIndicator } from "@/components/loading-indicator";
import { MainContent } from "@/components/main-content";
import { FilterSelect } from "@/components/search/filter-select";
import { TranslatorLink } from "@/components/translator-link";
import { getLanguageLabel } from "@/lib/get-language-label";
import { getSearchParam, type SearchParams } from "@/lib/search/params";
import { search } from "@/lib/search/search";

interface TranslatorsPageProps {
	searchParams: Promise<SearchParams>;
}

export default async function TranslatorsPage(props: TranslatorsPageProps): Promise<ReactNode> {
	const { searchParams } = props;

	const t = await getTranslations("Loading");

	return (
		<MainContent className="mx-auto w-screen max-w-(--breakpoint-lg) p-6">
			<Suspense fallback={<LoadingIndicator aria-label={t("loading")} className="p-8" />}>
				<Translators searchParams={searchParams} />
			</Suspense>
		</MainContent>
	);
}

async function Translators(props: TranslatorsPageProps): Promise<ReactNode> {
	const language = getSearchParam(await props.searchParams, "language");

	const t = await getTranslations("TranslatorsPage");
	const ti = await getTranslations("InstantSearch");
	const tl = await getTranslations("Languages");

	const { facets } = await search({
		facets: ["contains.translators.name", "language"],
		filterBy: "contains.has_translators:true",
		filters: { language },
		perPage: 0,
	});

	const languages = facets.language
		.map(({ value }) => {
			return {
				href: `/translators?language=${encodeURIComponent(value)}`,
				id: value,
				label: getLanguageLabel(tl, value),
			};
		})
		.sort((a, b) => {
			return a.label.localeCompare(b.label);
		});

	const translators = facets["contains.translators.name"].toSorted((a, b) => {
		return a.value < b.value ? -1 : 1;
	});

	const groups = groupBy(translators, ({ value }) => {
		return value[0]!.normalize("NFD").replace(/\p{Diacritic}/gu, "");
	});

	return (
		<Fragment>
			<div className="float-right w-60">
				<FilterSelect
					itemClassName="lowercase"
					items={[{ href: "/translators", id: "all", label: t("all languages") }, ...languages]}
					label={ti("filter_by.language")}
					selectedId={language ?? "all"}
				/>
			</div>
			<div>
				{Object.entries(groups).map(([key, translators]) => {
					return (
						<Fragment key={key}>
							<div className="mt-6 text-4xl font-medium">{key}</div>
							<div className="columns-4">
								{translators.map(({ value }) => {
									return (
										<div key={value} className="pt-1.5">
											<TranslatorLink translatorName={value} />
										</div>
									);
								})}
							</div>
						</Fragment>
					);
				})}
			</div>
		</Fragment>
	);
}
