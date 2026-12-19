"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { Results } from "@/components/instantsearch/results";
import { SingleRefinementList } from "@/components/instantsearch/single-refinement-list";
import { ThomasBernhardInstantSearchProvider } from "@/components/instantsearch/thomas-bernhard/thomasbernhard-instantsearchprovider";
import { MainContent } from "@/components/main-content";
import { getLanguageLabel } from "@/lib/get-language-label";

export function LanguagesPage(): ReactNode {
	const t = useTranslations("LanguagesPage");
	const tl = useTranslations("Languages");

	return (
		<ThomasBernhardInstantSearchProvider pageName="languages" pathnameField="language">
			<MainContent>
				<div className="grid h-full grid-cols-[25%_75%] gap-6 px-2">
					<div className="relative h-full">
						<SingleRefinementList
							allLabel={t("all languages")}
							attribute={"language"}
							className="lowercase"
							pathname="languages"
							refinementArgs={{
								transformItems: (items) => {
									return items
										.map((item) => {
											item.label = getLanguageLabel(tl, item.label);
											return item;
										})
										.sort((a, b) => {
											return a.label.localeCompare(b.label);
										});
								},
							}}
						/>
					</div>
					<Results />
				</div>
			</MainContent>
		</ThomasBernhardInstantSearchProvider>
	);
}
