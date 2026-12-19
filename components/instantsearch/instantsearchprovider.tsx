"use client";

import { useTranslations } from "next-intl";
import { type ReactNode, Suspense } from "react";
import { InstantSearchNext } from "react-instantsearch-nextjs";
import type { SearchClient } from "typesense-instantsearch-adapter";

import { LoadingIndicator } from "@/components/loading-indicator";
import {
	instantSearchNextAbbreviatedStateMapping,
	instantSearchNextRefinementInPathnameRouterConfig,
} from "@/lib/utils/instantsearch-urls";

export interface InstantSearchProviderProps {
	children?: ReactNode;
	// TODO refactor by referring to arguments of the config functions below
	searchClient: SearchClient;
	collectionName: string;
	queryArgsToMenuFields?: Record<string, string>;
	defaultSort?: string;
	pageName?: string;
	pathnameField?: string;
}

export function InstantSearchProvider(props: InstantSearchProviderProps): ReactNode {
	const {
		children,
		collectionName,
		defaultSort,
		pageName,
		pathnameField,
		queryArgsToMenuFields,
		searchClient,
	} = props;

	const t = useTranslations("Loading");

	return (
		<Suspense fallback={<LoadingIndicator aria-label={t("loading")} className="p-8" />}>
			<InstantSearchNext
				indexName={collectionName}
				routing={{
					router: instantSearchNextRefinementInPathnameRouterConfig(pageName, pathnameField),
					stateMapping: instantSearchNextAbbreviatedStateMapping(
						collectionName,
						defaultSort,
						queryArgsToMenuFields,
						pathnameField,
					),
				}}
				searchClient={searchClient}
			>
				{children}
			</InstantSearchNext>
		</Suspense>
	);
}
