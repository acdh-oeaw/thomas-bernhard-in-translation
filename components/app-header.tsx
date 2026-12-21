import { getExtracted } from "next-intl/server";
import type { ReactNode } from "react";

import { ColorSchemeSwitcher } from "@/components/color-scheme-switcher";
import { Link } from "@/components/link";
import { createHref } from "@/lib/create-href";
import { getCategoryLabels } from "@/lib/get-category-labels";

import { AppHeaderMobileMenu } from "./app-header-mobile-menu";
import { AppHeaderNavMenu } from "./app-header-nav-menu";
import { LocaleSwitcher } from "./locale-switcher";

export async function AppHeader(): Promise<ReactNode> {
	const t = await getExtracted();
	const categoryLabels = await getCategoryLabels();

	return (
		<header className="mx-auto grid w-full max-w-(--breakpoint-xl) auto-cols-auto grid-flow-col items-start gap-6 border-b p-6">
			<AppHeaderMobileMenu categoryLabels={categoryLabels} />
			<div className="flex min-h-9 items-center gap-2">
				<Link className="font-bold lowercase" href={createHref({})}>
					{t("Thomas Bernhard in Translation")}
				</Link>
			</div>
			<AppHeaderNavMenu categoryLabels={categoryLabels} />
			<div className="ml-auto flex w-fit items-center gap-4">
				<ColorSchemeSwitcher />
				<LocaleSwitcher />
			</div>
		</header>
	);
}
