import { ArrowUpDown, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Label } from "react-aria-components";
import { useSortBy } from "react-instantsearch";

import { collectionName } from "@/lib/data";

import { Select, SelectContent, SelectItem, SelectPopover, SelectTrigger } from "../ui/select";

type SortField = keyof Messages["InstantSearch"]["sort"];

interface InstantSearchSortByProps {
	sortOptions: Partial<Record<SortField, LucideIcon>>;
}

export function InstantSearchSortBy(props: InstantSearchSortByProps): ReactNode {
	const t = useTranslations("InstantSearch");

	const sortByItems = (Object.keys(props.sortOptions) as Array<SortField>).map((field) => {
		return {
			label: t(`sort.${field}`),
			value: `${collectionName}/sort/${field}`,
		};
	});

	const { currentRefinement, options, refine } = useSortBy({
		items: sortByItems,
	});

	const getIcon = (value: string): LucideIcon => {
		return props.sortOptions[value.split("/")[2] as SortField] ?? ArrowUpDown;
	};

	const SelectedIcon = getIcon(currentRefinement);
	return (
		<Select
			defaultValue={currentRefinement}
			onChange={(selected) => {
				refine(selected as string);
			}}
		>
			<Label className="sr-only">sort order</Label>
			<SelectTrigger>
				{/* The icon is looked up, not created during render. */}
				{/* oxlint-disable-next-line react/static-components */}
				<SelectedIcon size={20} />
			</SelectTrigger>
			<SelectPopover className="w-fit">
				<SelectContent>
					{options.map((o) => {
						const Icon = getIcon(o.value);
						return (
							<SelectItem key={o.value} className="gap-2" id={o.value} textValue={o.label}>
								<Icon size={20} />
								<span>{o.label}</span>
							</SelectItem>
						);
					})}
				</SelectContent>
			</SelectPopover>
		</Select>
	);
}
