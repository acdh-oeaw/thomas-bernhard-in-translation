"use client";

import { LayoutGrid, LayoutList } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactNode, useOptimistic, useTransition } from "react";

import { SwitchButton, SwitchField, SwitchIndicator } from "@/components/ui/switch";
import { useRouter } from "@/lib/navigation";
import { createSearchHref, type SearchState } from "@/lib/search/params";

interface ViewSwitchProps {
	pathname: string;
	state: SearchState;
}

export function ViewSwitch(props: ViewSwitchProps): ReactNode {
	const { pathname, state } = props;

	const t = useTranslations("InstantSearch");
	const router = useRouter();
	const [isPending, startTransition] = useTransition();
	const [optimisticView, setOptimisticView] = useOptimistic(state.view);

	return (
		<SwitchField
			aria-busy={isPending}
			isSelected={optimisticView === "table"}
			onChange={(isSelected) => {
				const view = isSelected ? "table" : "covers";

				startTransition(() => {
					setOptimisticView(view);
					router.push(createSearchHref(pathname, state, { view }), { scroll: false });
				});
			}}
		>
			<SwitchButton>
				<LayoutGrid size={18} />
				<SwitchIndicator />
				<LayoutList size={18} />
				<span className="sr-only">{t("view.table")}</span>
			</SwitchButton>
		</SwitchField>
	);
}
