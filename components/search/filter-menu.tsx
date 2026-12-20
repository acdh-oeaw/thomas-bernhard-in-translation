"use client";

import { cn } from "@acdh-oeaw/style-variants";
import { useTranslations } from "next-intl";
import { type ReactNode, useId, useState } from "react";

import { FilterLink } from "@/components/search/filter-link";

const initialItemCount = 10;

interface FilterMenuItem {
	count: number;
	href: string;
	id: string;
	label: string;
}

interface FilterMenuProps {
	className?: string;
	items: Array<FilterMenuItem>;
	label: string;
	selectedId: string | undefined;
}

export function FilterMenu(props: FilterMenuProps): ReactNode {
	const { className, items, label, selectedId } = props;

	const t = useTranslations("SearchPage");
	const labelId = useId();
	const [isExpanded, setIsExpanded] = useState(false);

	if (items.length === 0) {
		return null;
	}

	return (
		<nav aria-labelledby={labelId}>
			<div className="mt-4 text-right text-lg font-medium" id={labelId}>
				{label}
			</div>
			<div className="py-2 text-right">
				<ul>
					{items.slice(0, isExpanded ? undefined : initialItemCount).map((item) => {
						const isSelected = item.id === selectedId;

						return (
							<li key={item.id} className="pb-2 leading-tight">
								<FilterLink
									className={isSelected ? "font-bold" : undefined}
									href={item.href}
									isSelected={isSelected}
								>
									<span className={cn("pl-1", className)}>{item.label}</span> ({item.count})
								</FilterLink>
							</li>
						);
					})}
				</ul>
				{items.length > initialItemCount ? (
					<button
						aria-expanded={isExpanded}
						className="pb-4 text-sm text-link hover:text-link-hover"
						onClick={() => {
							setIsExpanded(!isExpanded);
						}}
						type="button"
					>
						{t(isExpanded ? "show less" : "show more")}
					</button>
				) : null}
			</div>
		</nav>
	);
}
