"use client";
import { cn } from "@acdh-oeaw/style-variants";
import { useTranslations } from "next-intl";
import { Label } from "react-aria-components";
import { type RefinementListItem, useMenu, type UseMenuProps } from "react-instantsearch";

import { Select, SelectContent, SelectItem, SelectPopover, SelectTrigger } from "../ui/select";

interface SingleRefinementDropdownProps {
	attribute: string;
	allLabel: string;
	refinementArgs?: Partial<UseMenuProps>;
	className?: string;
	itemClassName?: string;
}

const defaultTransformItems = (items: Array<RefinementListItem>) => {
	return items.map((item) => {
		item.label = `${item.label} (${item.count})`;
		return item;
	});
};

// a refinement dropdown that is alphabetically ordered
export function SingleRefinementDropdown(props: SingleRefinementDropdownProps) {
	const t = useTranslations("InstantSearch");
	const { items, refine } = useMenu({
		attribute: props.attribute,
		limit: 1000,
		sortBy: ["name"],
		transformItems: defaultTransformItems,
		...props.refinementArgs,
	});

	return (
		<Select
			onChange={(selected) => {
				// TODO better to do getElementById and read key, than use id directly
				refine(selected === "all" ? "" : (selected as string));
			}}
		>
			<Label className="sr-only">{t("filter_by.language")}</Label>
			<SelectTrigger
				className={(defaultClassName) => {
					return cn(defaultClassName, props.className, props.itemClassName);
				}}
			>
				{items.find((i) => {
					return i.isRefined;
				})?.label ?? props.allLabel}
			</SelectTrigger>
			<SelectPopover>
				<SelectContent>
					<SelectItem
						key={"all"}
						className={props.itemClassName}
						id={"all"}
						textValue={props.allLabel}
					>
						{props.allLabel}
					</SelectItem>
					{items.map((o) => {
						return (
							<SelectItem
								key={o.value}
								className={props.itemClassName}
								id={o.value}
								textValue={o.label}
							>
								{o.label}
							</SelectItem>
						);
					})}
				</SelectContent>
			</SelectPopover>
		</Select>
	);
}
