"use client";

import { useTranslations } from "next-intl";
import { type ReactNode, useEffect, useRef, useTransition } from "react";

import { Link } from "@/components/link";
import { buttonStyles } from "@/components/ui/button";
import { useRouter } from "@/lib/navigation";

interface LoadMoreProps {
	href: string;
}

export function LoadMore(props: LoadMoreProps): ReactNode {
	const { href } = props;

	const t = useTranslations("InstantSearch");
	const router = useRouter();
	const [isPending, startTransition] = useTransition();
	const ref = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (ref.current == null || isPending) {
			return undefined;
		}

		const observer = new IntersectionObserver((entries) => {
			if (
				entries.some((entry) => {
					return entry.isIntersecting;
				})
			) {
				startTransition(() => {
					router.replace(href, { scroll: false });
				});
			}
		});

		observer.observe(ref.current);

		return () => {
			observer.disconnect();
		};
	}, [href, isPending, router]);

	return (
		<div ref={ref} aria-busy={isPending} className="text-center">
			<Link className={buttonStyles({})} href={href} prefetch={false} replace={true} scroll={false}>
				{t("show_more")}
			</Link>
		</div>
	);
}
