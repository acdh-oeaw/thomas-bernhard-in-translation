"use client";

import { ArrowDownAZ, CalendarArrowDown, CalendarArrowUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactNode, useOptimistic, useTransition } from "react";
import { Label } from "react-aria-components";

import {
	Select,
	SelectContent,
	SelectItem,
	SelectPopover,
	SelectTrigger,
} from "@/components/ui/select";
import { useRouter } from "@/lib/navigation";
import {
	createSearchHref,
	type SearchState,
	type SortOrder,
	sortOrders,
} from "@/lib/search/params";

const icons = {
	"title:asc": ArrowDownAZ,
	"year:asc": CalendarArrowDown,
	"year:desc": CalendarArrowUp,
};

interface SortSelectProps {
	pathname: string;
	state: SearchState;
}

export function SortSelect(props: SortSelectProps): ReactNode {
	const { pathname, state } = props;

	const t = useTranslations("InstantSearch");
	const router = useRouter();
	const [isPending, startTransition] = useTransition();
	const [optimisticSort, setOptimisticSort] = useOptimistic(state.sort);

	const SelectedIcon = icons[optimisticSort];

	return (
		<Select
			aria-busy={isPending}
			onChange={(key) => {
				const sort = key as SortOrder;

				startTransition(() => {
					setOptimisticSort(sort);
					router.push(createSearchHref(pathname, state, { sort }), { scroll: false });
				});
			}}
			value={optimisticSort}
		>
			<Label className="sr-only">{t("sort_by")}</Label>
			<SelectTrigger>
				<SelectedIcon size={20} />
			</SelectTrigger>
			<SelectPopover className="w-fit">
				<SelectContent>
					{sortOrders.map((order) => {
						const Icon = icons[order];
						const label = t(`sort.${order}`);

						return (
							<SelectItem key={order} className="gap-2" id={order} textValue={label}>
								<Icon size={20} />
								<span>{label}</span>
							</SelectItem>
						);
					})}
				</SelectContent>
			</SelectPopover>
		</Select>
	);
}
