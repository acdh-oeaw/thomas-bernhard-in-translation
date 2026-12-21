"use client";

import { cn } from "@acdh-oeaw/style-variants";
import { useTranslations } from "next-intl";
import { Menu, type MenuProps } from "react-instantsearch";

import { Results } from "@/components/instantsearch/results";
import { MainContent } from "@/components/main-content";
import { getLanguageLabel } from "@/lib/get-language-label";

function FilterMenu(props: {
	attribute: string;
	label: string;
	className?: string;
	transformItems?: MenuProps["transformItems"];
}) {
	const t = useTranslations("SearchPage");
	return (
		<>
			<div className="mt-4 text-right text-lg font-medium">
				{/* TODO if count == 0, hide altogether */}
				{props.label}
			</div>
			<Menu
				attribute={props.attribute}
				classNames={{
					count: 'before:content-["("] after:content-[")"]',
					disabledShowMore: "hidden",
					item: "leading-tight pb-2 hover:text-link-hover",
					label: cn("px-1", props.className),
					list: "text-link",
					root: "py-2 text-right",
					selectedItem: "font-bold text-link-active",
					showMore: "text-sm pb-4 text-link hover:text-link-hover",
				}}
				showMore={true}
				showMoreLimit={25}
				sortBy={["isRefined", "count", "name"]}
				transformItems={props.transformItems}
				translations={{
					showMoreButtonText({ isShowingMore }) {
						return t(isShowingMore ? "show less" : "show more");
					},
				}}
			/>
		</>
	);
}

export default function SearchPage() {
	const t = useTranslations("SearchPage");
	const tl = useTranslations("Languages");
	return (
		<MainContent>
			<div className="grid h-full grid-cols-[25%_75%] gap-6 px-2">
				<div className="relative h-full">
					<div className="absolute size-full overflow-y-auto px-2">
						<FilterMenu
							attribute="contains.work.short_title"
							label={t("contains_work_short_title")}
						/>

						<FilterMenu
							attribute="language"
							label={t("language")}
							className="lowercase"
							transformItems={(items) => {
								return items.map((item) => {
									item.label = getLanguageLabel(tl, item.label);
									return item;
								});
							}}
						/>

						{
							// FIXME when changing the query removes a refinement from the list, that refinement
							// should become inactive!? otherwise it's not clear that it's still toggled...
							// TODO pass transform
							// <FilterMenu attribute="contains.work.category" />
						}

						<FilterMenu
							attribute="contains.translators.name"
							label={t("contains_translators_name")}
						/>
					</div>
				</div>
				<Results />
			</div>
		</MainContent>
	);
}
