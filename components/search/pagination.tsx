import { cn } from "@acdh-oeaw/style-variants";
import { useExtracted } from "next-intl";
import type { ReactNode } from "react";

import { Link } from "@/components/link";

/** Number of pages displayed before and after the current page. */
const padding = 3;

interface PaginationProps {
	createHref: (page: number) => string;
	page: number;
	pageCount: number;
}

export function Pagination(props: PaginationProps): ReactNode {
	const { createHref, page, pageCount } = props;

	const t = useExtracted();

	const length = Math.min(2 * padding + 1, pageCount);
	const start = Math.max(1, Math.min(page - padding, pageCount - length + 1));
	const pages = Array.from({ length }, (_, index) => {
		return start + index;
	});

	const isFirst = page <= 1;
	const isLast = page >= pageCount;

	return (
		<nav aria-label={t("Pagination")} className="my-1 w-fit self-center justify-self-center">
			<ul className="flex">
				<PaginationItem href={isFirst ? null : createHref(1)} label={t("First page")}>
					‹‹
				</PaginationItem>
				<PaginationItem href={isFirst ? null : createHref(page - 1)} label={t("Previous page")}>
					‹
				</PaginationItem>
				{pages.map((number) => {
					return (
						<PaginationItem
							key={number}
							href={createHref(number)}
							isCurrent={number === page}
							label={t("Page {page}", { page: String(number) })}
						>
							{number}
						</PaginationItem>
					);
				})}
				<PaginationItem href={isLast ? null : createHref(page + 1)} label={t("Next page")}>
					›
				</PaginationItem>
				<PaginationItem href={isLast ? null : createHref(pageCount)} label={t("Last page")}>
					››
				</PaginationItem>
			</ul>
		</nav>
	);
}

interface PaginationItemProps {
	children: ReactNode;
	href: string | null;
	isCurrent?: boolean;
	label: string;
}

function PaginationItem(props: PaginationItemProps): ReactNode {
	const { children, href, isCurrent = false, label } = props;

	const className = "border text-center inline-block py-1 px-2 rounded-sm w-full";

	return (
		<li
			className={cn(
				"mx-0.5 min-w-10 text-link",
				href == null && "bg-secondary text-on-secondary",
				isCurrent && "rounded-sm border border-focus-ring text-primary",
			)}
		>
			{href != null ? (
				<Link
					aria-current={isCurrent ? "page" : undefined}
					aria-label={label}
					className={className}
					href={href}
					prefetch={false}
					scroll={false}
				>
					{children}
				</Link>
			) : (
				<span aria-hidden={true} className={className}>
					{children}
				</span>
			)}
		</li>
	);
}
