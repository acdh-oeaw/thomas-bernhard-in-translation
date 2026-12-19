"use client";

import { groupBy } from "@acdh-oeaw/lib";
import type { MenuItem } from "instantsearch.js/es/connectors/menu/connectMenu";
import { useTranslations } from "next-intl";
import { Fragment } from "react";
import { useMenu } from "react-instantsearch";

import { SingleRefinementDropdown } from "@/components/instantsearch/single-refinement-dropdown";
import { ThomasBernhardInstantSearchProvider } from "@/components/instantsearch/thomas-bernhard/thomasbernhard-instantsearchprovider";
import { MainContent } from "@/components/main-content";
import { TranslatorLink } from "@/components/translator-link";

function TranslatorsList() {
	const { items } = useMenu({
		attribute: "contains.translators.name",
		limit: 1000,
		sortBy: ["name"],
	});

	const groups = groupBy<MenuItem, string>(items, (item: MenuItem) => {
		return item.label[0]!.normalize("NFD").replace(/\p{Diacritic}/gu, "");
	});
	return (
		<div>
			{Object.keys(groups).map((key) => {
				return (
					<Fragment key={key}>
						<div className="mt-6 text-4xl font-medium">{key}</div>
						<div className="columns-4">
							{groups[key]!.map((item: MenuItem, i: number) => {
								return (
									<div key={i} className="pt-1.5">
										<TranslatorLink translatorName={item.label} />
									</div>
								);
							})}
						</div>
					</Fragment>
				);
			})}
		</div>
	);
}

export default function TranslatorsPage() {
	const t = useTranslations("TranslatorsPage");
	const tl = useTranslations("Languages");
	return (
		<MainContent className="mx-auto w-screen max-w-screen-lg p-6">
			<ThomasBernhardInstantSearchProvider
				filters="contains.has_translators:true"
				queryArgsToMenuFields={{ language: "language" }}
			>
				<div className="float-right w-60">
					<SingleRefinementDropdown
						allLabel={t("all languages")}
						attribute={"language"}
						itemClassName="lowercase"
						refinementArgs={{
							transformItems: (items) => {
								return items
									.map((item) => {
										// oxlint-disable-next-line typescript/no-explicit-any
										item.label = tl(item.label as any);
										return item;
									})
									.sort((a, b) => {
										return a.label.localeCompare(b.label);
									});
							},
						}}
					/>
				</div>
				<TranslatorsList />
			</ThomasBernhardInstantSearchProvider>
		</MainContent>
	);
}
