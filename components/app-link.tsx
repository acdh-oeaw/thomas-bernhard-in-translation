"use client";

import { cn } from "@acdh-oeaw/style-variants";
import type { ReactNode } from "react";

import { Link, type LinkProps } from "@/components/link";

interface AppLinkProps extends LinkProps {}

export function AppLink(props: AppLinkProps): ReactNode {
	const { children, className, ...rest } = props;

	return (
		<Link
			{...rest}
			className={cn(
				"text-link transition hover:text-link-hover focus-visible:text-link-hover aria-[current]:font-medium aria-[current]:text-link-active",
				className,
			)}
		>
			{children}
		</Link>
	);
}
