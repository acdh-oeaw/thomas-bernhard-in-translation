"use client";

import { cn } from "@acdh-oeaw/style-variants";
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

interface FilterSelectItem {
	href: string;
	id: string;
	label: string;
}

interface FilterSelectProps {
	className?: string;
	itemClassName?: string;
	items: Array<FilterSelectItem>;
	label: string;
	selectedId: string;
}

export function FilterSelect(props: FilterSelectProps): ReactNode {
	const { className, itemClassName, items, label, selectedId } = props;

	const router = useRouter();
	const [isPending, startTransition] = useTransition();
	const [optimisticId, setOptimisticId] = useOptimistic(selectedId);

	/** Fall back to the first item, which resets the filter, when there is no option for the value. */
	const selectedItem =
		items.find((item) => {
			return item.id === optimisticId;
		}) ?? items[0];

	return (
		<Select
			aria-busy={isPending}
			onChange={(id) => {
				const item = items.find((item) => {
					return item.id === id;
				});

				if (item == null) {
					return;
				}

				startTransition(() => {
					setOptimisticId(item.id);
					router.push(item.href, { scroll: false });
				});
			}}
			value={optimisticId}
		>
			<Label className="sr-only">{label}</Label>
			<SelectTrigger className={cn(className, itemClassName)}>{selectedItem?.label}</SelectTrigger>
			<SelectPopover>
				<SelectContent items={items}>
					{(item) => {
						return (
							<SelectItem className={itemClassName} id={item.id} textValue={item.label}>
								{item.label}
							</SelectItem>
						);
					}}
				</SelectContent>
			</SelectPopover>
		</Select>
	);
}
