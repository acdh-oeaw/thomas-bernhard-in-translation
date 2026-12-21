import "server-only";

import { client, collectionName } from "@/lib/data";
import type { Publication } from "@/lib/model";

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
	maxFacetOptions?: number;
	page?: number;
	perPage?: number;
	query?: string;
	sortBy?: string;
}

export interface SearchResult<TField extends FacetField> {
	facets: Record<TField, Array<FacetOption>>;
	publications: Array<Publication>;
	total: number;
}

const queryBy = "title,contains.title,contains.work.title,contains.translators.name,publisher";

function createFilter(field: string, value: string): string {
	/** Backticks quote the value, and cannot be escaped. */
	return `${field}:=[\`${value.replaceAll("`", "")}\`]`;
}

export async function search<TField extends FacetField>(
	options: SearchOptions<TField>,
): Promise<SearchResult<TField>> {
	const {
		facets,
		filterBy,
		filters = {},
		maxFacetOptions = 1000,
		page = 1,
		perPage = 20,
		query = "*",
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
		q: query,
		query_by: queryBy,
	};

	const { results } = await client.multiSearch.perform<Array<Publication>>({
		searches: [
			{
				...common,
				facet_by: facets.join(","),
				filter_by: createFilterBy(),
				page,
				per_page: perPage,
				...(sortBy != null ? { sort_by: sortBy } : {}),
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
					per_page: 0,
				};
			}),
		],
	});

	for (const result of results) {
		/** Errors in individual searches don't reject the request. */
		if ("error" in result) {
			throw new Error(`Search failed: ${String(result.error)}`);
		}
	}

	const [main, ...others] = results;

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
		publications:
			main?.hits?.map((hit) => {
				return hit.document;
			}) ?? [],
		total: main?.found ?? 0,
	};
}
