import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { ColorSchemeSwitcher } from "@/components/color-scheme-switcher";
import { Link } from "@/components/link";
import { createHref } from "@/lib/create-href";

import { AppHeaderMobileMenu } from "./app-header-mobile-menu";
import { AppHeaderNavMenu } from "./app-header-nav-menu";
import { LocaleSwitcher } from "./locale-switcher";

export function AppHeader(): ReactNode {
	const t = useTranslations("AppHeader");
	return (
		<header className="mx-auto grid w-full max-w-(--breakpoint-xl) auto-cols-auto grid-flow-col items-start gap-6 border-b p-6">
			<AppHeaderMobileMenu />
			<div className="flex min-h-9 items-center gap-2">
				<Link className="font-bold lowercase" href={createHref({})}>
					{t("title")}
				</Link>
			</div>
			<AppHeaderNavMenu />
			<div className="ml-auto flex w-fit items-center gap-4">
				<ColorSchemeSwitcher />
				<LocaleSwitcher />
			</div>
		</header>
	);
}
