export type SearchParams = Record<string, Array<string> | string | undefined>;

export const pageSize = 20;

export const sortOrders = ["year:asc", "year:desc", "title:asc"] as const;

export type SortOrder = (typeof sortOrders)[number];

export const defaultSortOrder: SortOrder = "year:asc";

export type View = "covers" | "table";

/** The url is the only source of truth for the current search. */
export interface SearchState {
	/** Selected filters which are stored in search params, by name of the search param. */
	filters: Record<string, string | undefined>;
	page: number;
	query: string;
	sort: SortOrder;
	view: View;
}

/**
 * Search params used to be encoded twice. They are already decoded once at this point, so this is
 * only needed to keep supporting previously shared links.
 */
function decodeLegacyValue(value: string): string {
	try {
		return decodeURI(value);
	} catch {
		return value;
	}
}

export function getSearchParam(searchParams: SearchParams, name: string): string | undefined {
	const param = searchParams[name];
	const value = Array.isArray(param) ? param[0] : param;

	if (value == null || value === "") {
		return undefined;
	}

	return decodeLegacyValue(value);
}

export function getSearchState(
	searchParams: SearchParams,
	filterNames: Array<string> = [],
): SearchState {
	const page = Number(getSearchParam(searchParams, "page"));
	const sort = getSearchParam(searchParams, "sort");

	return {
		filters: Object.fromEntries(
			filterNames.map((name) => {
				return [name, getSearchParam(searchParams, name)];
			}),
		),
		page: Number.isSafeInteger(page) && page > 0 ? page : 1,
		query: getSearchParam(searchParams, "q") ?? "",
		sort:
			sortOrders.find((order) => {
				return order === sort;
			}) ?? defaultSortOrder,
		view: getSearchParam(searchParams, "view") === "table" ? "table" : "covers",
	};
}

/** Every change goes back to the first page, unless a `page` is provided. */
export function createSearchHref(
	pathname: string,
	state: SearchState,
	changes: Partial<SearchState> = {},
): string {
	const { filters, page, query, sort, view } = { ...state, page: 1, ...changes };

	const params = {
		q: query,
		...filters,
		sort: sort !== defaultSortOrder ? sort : undefined,
		view: view !== "covers" ? view : undefined,
		page: page > 1 ? String(page) : undefined,
	};

	const search = Object.entries(params)
		.filter((entry): entry is [string, string] => {
			return Boolean(entry[1]);
		})
		.map(([name, value]) => {
			return `${name}=${encodeURIComponent(value)}`;
		})
		.join("&");

	return search ? `${pathname}?${search}` : pathname;
}
