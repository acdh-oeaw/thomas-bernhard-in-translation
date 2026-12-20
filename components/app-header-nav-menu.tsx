"use client";
import { useExtracted } from "next-intl";
import { type ReactNode, useId, useState } from "react";

import { AppNavLink } from "@/components/app-nav-link";
import { createHref } from "@/lib/create-href";
import { type Category, otherCategories, proseCategories } from "@/lib/model";
import { usePathname } from "@/lib/navigation";

import { DisclosureButton } from "./disclosure-button";

interface NavLinkItem {
	type: "link";
	href: string;
	label: string;
	onClick?: () => void;
}

interface NavDisclosureItem {
	type: "disclosure";
	controls: string;
	label: string;
	state: boolean;
	setState: (open: boolean) => void;
}

type NavItem = NavLinkItem | NavDisclosureItem;

function renderNavItem(item: NavItem): ReactNode {
	if (item.type === "link") {
		return (
			<AppNavLink className="lowercase" href={item.href} onClick={item.onClick}>
				{item.label}
			</AppNavLink>
		);
	}
	return (
		<DisclosureButton
			controls={item.controls}
			label={item.label}
			setState={item.setState}
			state={item.state}
		/>
	);
}

interface AppHeaderNavMenuProps {
	categoryLabels: Record<Category, string>;
}

export function AppHeaderNavMenu(props: AppHeaderNavMenuProps): ReactNode {
	const { categoryLabels } = props;

	const t = useExtracted();

	const worksMenu = useId();
	const proseMenu = useId();

	// disclosures might start off open if we first land on a work page
	const pathname = usePathname();
	const [proseMenuOpen, setProseMenuOpen] = useState(
		proseCategories.some((c) => {
			return pathname.startsWith(`/works/${c}`);
		}),
	);
	const [worksMenuOpen, setWorksMenuOpen] = useState(
		proseMenuOpen ||
			otherCategories.some((c) => {
				return pathname.startsWith(`/works/${c}`);
			}),
	);

	const closeMenus = () => {
		setWorksMenuOpen(false);
		setProseMenuOpen(false);
	};

	const topLevelItems: Record<string, NavItem> = {
		home: {
			type: "link",
			href: createHref({ pathname: "/" }),
			label: t("home"),
			onClick: closeMenus,
		},
		works: {
			type: "disclosure",
			controls: worksMenu,
			label: t("works"),
			state: worksMenuOpen,
			setState: setWorksMenuOpen,
		},
		languages: {
			type: "link",
			href: createHref({ pathname: "/languages" }),
			label: t("languages"),
			onClick: closeMenus,
		},
		translators: {
			type: "link",
			href: createHref({ pathname: "/translators" }),
			label: t("translators"),
			onClick: closeMenus,
		},
		about: {
			type: "link",
			href: createHref({ pathname: "/about" }),
			label: t("about this page"),
			onClick: closeMenus,
		},
		search: {
			type: "link",
			href: createHref({ pathname: "/search" }),
			label: t("search"),
			onClick: closeMenus,
		},
	};

	const worksMenuItems: Record<string, NavItem> = {
		prose: {
			type: "disclosure",
			controls: proseMenu,
			label: t("prose"),
			state: proseMenuOpen,
			setState: setProseMenuOpen,
		},
		...Object.fromEntries<NavItem>(
			otherCategories.map((c): [string, NavItem] => {
				return [
					c,
					{
						type: "link",
						href: `/works/${c}`,
						label: categoryLabels[c],
						onClick: () => {
							setProseMenuOpen(false);
						},
					},
				];
			}),
		),
	};

	const proseMenuItems: Record<string, NavItem> = Object.fromEntries<NavItem>(
		proseCategories.map((c): [string, NavItem] => {
			return [c, { type: "link", href: `/works/${c}`, label: categoryLabels[c] }];
		}),
	);

	return (
		<nav aria-label={t("Primary")} className="hidden flex-col justify-center lg:flex">
			<ul className="flex min-h-9 items-center gap-6 text-sm" role="list">
				{Object.entries(topLevelItems).map(([id, item]) => {
					return <li key={id}>{renderNavItem(item)}</li>;
				})}
			</ul>
			{worksMenuOpen ? (
				<ul
					className="mt-4 flex min-h-9 items-center gap-6 text-center text-sm leading-4"
					id={worksMenu}
					role="list"
				>
					{Object.entries(worksMenuItems).map(([id, item]) => {
						return <li key={id}>{renderNavItem(item)}</li>;
					})}
				</ul>
			) : null}
			{worksMenuOpen && proseMenuOpen ? (
				<ul
					className="mt-4 flex min-h-9 items-center gap-6 text-center text-sm leading-4"
					id={proseMenu}
					role="list"
				>
					{Object.entries(proseMenuItems).map(([id, item]) => {
						return <li key={id}>{renderNavItem(item)}</li>;
					})}
				</ul>
			) : null}
		</nav>
	);
}
