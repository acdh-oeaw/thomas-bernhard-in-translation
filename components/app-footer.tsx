import { useExtracted } from "next-intl";
import type { ReactNode } from "react";

import { AppNavLink } from "@/components/app-nav-link";
import type { LinkProps } from "@/components/link";
import { createHref } from "@/lib/create-href";

export function AppFooter(): ReactNode {
	const t = useExtracted();

	const links = {
		imprint: { href: createHref({ pathname: "/imprint" }), label: t("Imprint") },
	} satisfies Record<string, { href: LinkProps["href"]; label: string }>;

	return (
		<footer className="m-auto w-full max-w-(--breakpoint-xl) border-t">
			<div className="container my-3 flex items-center justify-between gap-4">
				<nav aria-label={t("Secondary")}>
					<ul className="flex items-center gap-4 text-sm" role="list">
						{Object.entries(links).map(([id, link]) => {
							return (
								<li key={id}>
									<AppNavLink href={link.href}>{link.label}</AppNavLink>
								</li>
							);
						})}
					</ul>
				</nav>
			</div>
		</footer>
	);
}
