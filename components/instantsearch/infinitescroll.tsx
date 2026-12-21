import { useTranslations } from "next-intl";
import { type ReactNode, useEffect, useRef } from "react";
import {
	createInfiniteHitsSessionStorageCache,
	type InfiniteHitsCache,
	useInfiniteHits,
	useInstantSearch,
} from "react-instantsearch";

import type { Publication } from "@/lib/model";

import { PublicationGrid } from "../publication-grid";
import { Button } from "../ui/button";

const sessionStorageCache =
	createInfiniteHitsSessionStorageCache() as unknown as InfiniteHitsCache<Publication>;

export function InfiniteScroll(): ReactNode {
	const t = useTranslations("InstantSearch");
	const { items, isLastPage, showMore } = useInfiniteHits<Publication>({
		cache: sessionStorageCache,
	});
	const { status } = useInstantSearch();
	const sentinelRef = useRef<HTMLDivElement>(null);
	useEffect(() => {
		/**
		 * While a new search is pending, there are no items yet, so the sentinel is visible, but
		 * `isLastPage` still refers to the previous results. Loading more items at this point would skip
		 * the first page of the new results.
		 */
		if (status !== "idle") {
			return undefined;
		}

		if (sentinelRef.current !== null) {
			const observer = new IntersectionObserver((entries) => {
				entries.forEach((entry) => {
					if (entry.isIntersecting && !isLastPage) {
						showMore();
						// showMore && showMore();
					}
				});
			});

			observer.observe(sentinelRef.current);

			return () => {
				observer.disconnect();
			};
		}
		return undefined;
	}, [isLastPage, showMore, status]);

	return (
		<div className="absolute grid w-full grid-rows-[1fr_auto]">
			<PublicationGrid publications={items} />
			{isLastPage ? (
				<hr className="mx-auto my-12 w-1/4 border-primary" />
			) : (
				<div ref={sentinelRef} className="text-center">
					<Button
						onPress={() => {
							showMore();
						}}
					>
						{t("show_more")}
					</Button>
				</div>
			)}
		</div>
	);
}
