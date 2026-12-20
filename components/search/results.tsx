import { useExtracted } from "next-intl";
import type { ReactNode } from "react";

import { PublicationGrid } from "@/components/publication-grid";
import { LoadMore } from "@/components/search/load-more";
import { Pagination } from "@/components/search/pagination";
import { PublicationTable } from "@/components/search/publication-table";
import { QueryField } from "@/components/search/query-field";
import { SortSelect } from "@/components/search/sort-select";
import { ViewSwitch } from "@/components/search/view-switch";
import type { Publication } from "@/lib/model";
import { createSearchHref, pageSize, type SearchState } from "@/lib/search/params";

interface ResultsProps {
	/** Additional filters. */
	children?: ReactNode;
	pathname: string;
	publications: Array<Publication>;
	state: SearchState;
	total: number;
}

export function Results(props: ResultsProps): ReactNode {
	const { children, pathname, publications, state, total } = props;

	const t = useExtracted();

	const pageCount = Math.max(1, Math.ceil(total / pageSize));

	function createPageHref(page: number): string {
		return createSearchHref(pathname, state, { page });
	}

	return (
		<div className="grid h-full grid-rows-[auto_1fr]">
			<div className="flex flex-wrap place-content-between items-center justify-end gap-6 py-3 pr-6 pl-1">
				<QueryField pathname={pathname} state={state} />
				<span className="ml-5 grow">
					{t("{count, plural, =1 {# publication} other {# publications}}", { count: total })}
				</span>
				<SortSelect pathname={pathname} state={state} />
				{children}
				<ViewSwitch pathname={pathname} state={state} />
			</div>
			<div
				/** Scroll to top when results change, but not when more results are added. */
				key={createPageHref(state.view === "table" ? state.page : 1)}
				className="relative overflow-y-auto"
			>
				{state.view === "table" ? (
					<div className="absolute w-full">
						<Pagination createHref={createPageHref} page={state.page} pageCount={pageCount} />
						<PublicationTable publications={publications} />
						<Pagination createHref={createPageHref} page={state.page} pageCount={pageCount} />
					</div>
				) : (
					<div className="absolute grid w-full grid-rows-[1fr_auto]">
						<PublicationGrid publications={publications} />
						{state.page < pageCount ? (
							<LoadMore href={createPageHref(state.page + 1)} />
						) : (
							<hr className="mx-auto my-12 w-1/4 border-primary" />
						)}
					</div>
				)}
			</div>
		</div>
	);
}
