import { cn } from "@acdh-oeaw/style-variants";
import type { ReactNode } from "react";

import { FilterLink } from "@/components/search/filter-link";
import { PersistentScrollArea } from "@/components/search/persistent-scroll-area";

interface FilterListProps {
	/** Resets the filter. */
	all: { href: string; label: string };
	className?: string;
	id: string;
	items: Array<{ href: string; id: string; label: string }>;
	label: string;
	selectedId: string | undefined;
}

export function FilterList(props: FilterListProps): ReactNode {
	const { all, className, id, items, label, selectedId } = props;

	return (
		<PersistentScrollArea
			className="absolute grid size-full grid-rows-[auto_1fr] overflow-y-auto"
			id={id}
		>
			<nav aria-label={label} className="contents">
				<div className={cn("mt-1 px-2 text-right text-xl lowercase", className)}>
					<FilterLink href={all.href} isSelected={selectedId == null}>
						{all.label}
					</FilterLink>
				</div>
				<ul className="h-full p-2">
					{items.map((item) => {
						return (
							<li key={item.id} className={cn("p-1 text-right leading-tight", className)}>
								<FilterLink href={item.href} isSelected={item.id === selectedId}>
									{item.label}
								</FilterLink>
							</li>
						);
					})}
				</ul>
			</nav>
		</PersistentScrollArea>
	);
}
