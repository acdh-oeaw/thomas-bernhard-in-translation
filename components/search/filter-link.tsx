"use client";

import { cn } from "@acdh-oeaw/style-variants";
import type { ReactNode } from "react";

import { Link, useLinkStatus } from "@/components/link";

interface FilterLinkProps {
	children: ReactNode;
	className?: string;
	href: string;
	isSelected: boolean;
}

export function FilterLink(props: FilterLinkProps): ReactNode {
	const { children, className, href, isSelected } = props;

	return (
		<Link
			aria-current={isSelected ? "true" : undefined}
			className={cn(
				"hover:text-link-hover focus-visible:outline-2",
				isSelected ? "text-link-active" : "text-link",
				className,
			)}
			href={href}
			/** There can be many options, which would all be requested when scrolled into view. */
			prefetch={false}
			scroll={false}
		>
			<FilterLinkLabel>{children}</FilterLinkLabel>
		</Link>
	);
}

interface FilterLinkLabelProps {
	children: ReactNode;
}

function FilterLinkLabel(props: FilterLinkLabelProps): ReactNode {
	const { children } = props;

	const { pending } = useLinkStatus();

	return <span className={pending ? "text-link-active" : undefined}>{children}</span>;
}
