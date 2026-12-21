import "server-only";

import type { SearchResponse } from "typesense/lib/Typesense/Documents";

import { client, collectionName } from "@/lib/data";
import type { Publication } from "@/lib/model";
import { pageSize, type SearchState } from "@/lib/search/params";

export type FacetField =
	| "contains.translators.name"
	| "contains.work.id"
	| "contains.work.short_title"
	| "language";

export interface FacetOption {
	value: string;
	count: number;
}

interface SearchOptions<TField extends FacetField> {
	/** Fields to return filter options for. */
	facets: ReadonlyArray<TField>;
	/** Selected filter options. */
	filters?: Partial<Record<TField, string | undefined>>;
	/** Additional filter, which is not based on user input. */
	filterBy?: string;
	/** Number of publications to return. */
	limit: number;
	maxFacetOptions?: number;
	offset?: number;
	query?: string;
	sortBy?: string;
}

export interface SearchResult<TField extends FacetField> {
	facets: Record<TField, Array<FacetOption>>;
	publications: Array<Publication>;
	total: number;
}

/** Maximum number of results typesense returns for a single search. */
const maxLimit = 250;

const queryBy = "title,contains.title,contains.work.title,contains.translators.name,publisher";

function createFilter(field: FacetField, value: string): string {
	/** Numeric fields don't support quoted values. */
	if (field === "contains.work.id") {
		return `${field}:=${String(Number(value))}`;
	}

	/** Backticks quote the value, and cannot be escaped. */
	return `${field}:=[\`${value.replaceAll("`", "")}\`]`;
}

type SearchRequest = Parameters<
	typeof client.multiSearch.perform<Array<Publication>>
>[0]["searches"][number];

async function multiSearch(
	searches: Array<SearchRequest>,
): Promise<Array<SearchResponse<Publication>>> {
	const { results } = await client.multiSearch.perform<Array<Publication>>({ searches });

	for (const result of results) {
		/** Errors in individual searches don't reject the request. */
		if ("error" in result) {
			throw new Error(`Search failed: ${String(result.error)}`);
		}
	}

	return results;
}

function getPublications(response: SearchResponse<Publication> | undefined): Array<Publication> {
	return (
		response?.hits?.map((hit) => {
			return hit.document;
		}) ?? []
	);
}

export async function search<TField extends FacetField>(
	options: SearchOptions<TField>,
): Promise<SearchResult<TField>> {
	const {
		facets,
		filterBy,
		filters = {},
		limit,
		maxFacetOptions = 1000,
		offset = 0,
		query,
		sortBy,
	} = options;

	const selected = (Object.entries(filters) as Array<[TField, string | undefined]>).filter(
		(entry): entry is [TField, string] => {
			return entry[1] != null;
		},
	);

	function createFilterBy(excludedField?: TField): string {
		return [
			"erstpublikation:true",
			filterBy,
			...selected
				.filter(([field]) => {
					return field !== excludedField;
				})
				.map(([field, value]) => {
					return createFilter(field, value);
				}),
		]
			.filter(Boolean)
			.join(" && ");
	}

	const common = {
		collection: collectionName,
		max_facet_values: maxFacetOptions,
		/** Empty queries don't match anything. */
		q: query || "*",
		query_by: queryBy,
	};

	function createPublicationsSearch(offset: number, limit: number) {
		return {
			...common,
			filter_by: createFilterBy(),
			limit: Math.min(limit, maxLimit),
			offset,
			...(sortBy != null ? { sort_by: sortBy } : {}),
		};
	}

	const [main, ...others] = await multiSearch([
		{
			...createPublicationsSearch(offset, limit),
			facet_by: facets.join(","),
		},
		/**
		 * When a filter is selected, the results only include the selected option. To be able to switch
		 * to another one, options need to be requested without that filter.
		 */
		...selected.map(([field]) => {
			return {
				...common,
				facet_by: field,
				filter_by: createFilterBy(field),
				limit: 0,
			};
		}),
	]);

	const total = main?.found ?? 0;
	const publications = getPublications(main);

	const remainingSearches = [];
	const end = Math.min(offset + limit, total);

	for (let start = offset + maxLimit; start < end; start += maxLimit) {
		remainingSearches.push(createPublicationsSearch(start, end - start));
	}

	if (remainingSearches.length > 0) {
		publications.push(...(await multiSearch(remainingSearches)).flatMap(getPublications));
	}

	function getFacetOptions(field: TField): Array<FacetOption> {
		const index = selected.findIndex(([selectedField]) => {
			return selectedField === field;
		});
		const result = index === -1 ? main : others[index];
		const facet = result?.facet_counts?.find((facet) => {
			return facet.field_name === field;
		});

		return (
			facet?.counts.map(({ count, value }) => {
				return { count, value };
			}) ?? []
		);
	}

	return {
		facets: Object.fromEntries(
			facets.map((field) => {
				return [field, getFacetOptions(field)];
			}),
		) as Record<TField, Array<FacetOption>>,
		publications,
		total,
	};
}

/** In cover view, results of all pages up to the current one are displayed. */
export function getRange(state: SearchState): { limit: number; offset: number } {
	return state.view === "table"
		? { limit: pageSize, offset: (state.page - 1) * pageSize }
		: { limit: state.page * pageSize, offset: 0 };
}
