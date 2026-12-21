import type { BrowserHistoryArgs, StateMapping, UiState } from "react-instantsearch";

type RouteState = Record<string, string | undefined>;

/**
 * Query params used to be encoded twice. The router already decodes them once, so this is only
 * needed to keep supporting previously shared links.
 */
function decodeLegacyValue(value: string): string {
	try {
		return decodeURI(value);
	} catch {
		return value;
	}
}

// "The difference here is that routing.router takes the same options as the historyRouter."
export function instantSearchNextRefinementInPathnameRouterConfig(
	pageName?: string,
	pathnameField?: string,
): Partial<BrowserHistoryArgs<RouteState>> {
	return {
		createURL({ currentURL, routeState, qsModule }) {
			const parts = currentURL.pathname.split("/");
			if (pageName) {
				const splitPageName = pageName.split("/");
				if (parts.at(-1) !== splitPageName.at(-1)) {
					parts.pop();
				}
				// don't add value if it is undefined
				if (pathnameField && routeState[pathnameField]) {
					parts.push(routeState[pathnameField]);

					// remove field from state so it isn't also added to queryargs
					delete routeState[pathnameField];
				}
			}
			const qa = qsModule.stringify(routeState);
			return currentURL.origin + parts.join("/") + (qa && `?${qa}`);
		},
		parseURL({ currentURL, qsModule }) {
			const queryArgs = qsModule.parse(currentURL.search.slice(1));

			if (pageName) {
				// trim leading and trailing slashes
				const parts = currentURL.pathname.replace(/^\/+|\/+$/gm, "").split("/");
				const splitPageName = pageName.split("/");
				if (parts.at(-1) !== splitPageName.at(-1)) {
					// the last element is not the expected page name, assume it's the value of the
					// pathnameField
					queryArgs[pathnameField ?? pageName] = parts.at(-1);
				}
			}
			return queryArgs as RouteState;
		},
	};
}

export function instantSearchNextAbbreviatedStateMapping(
	collectionName: string,
	defaultSort?: string,
	queryArgsToMenuFields?: Record<string, string>,
	pathnameField?: string,
): StateMapping<UiState, RouteState> {
	return {
		routeToState(routeToState: RouteState) {
			if (!("sort" in routeToState)) {
				routeToState.sort = defaultSort;
			}
			const uiState = {
				[collectionName]: {
					menu: {},
					page: routeToState.page && decodeLegacyValue(routeToState.page),
					query: routeToState.q && decodeLegacyValue(routeToState.q),
					// refinementList: {},
					sortBy: routeToState.sort && `${collectionName}/sort/${routeToState.sort}`,
				},
			} as UiState;
			if (queryArgsToMenuFields) {
				Object.entries(queryArgsToMenuFields).forEach(([queryArg, field]) => {
					if (routeToState[queryArg]) {
						uiState[collectionName]!.menu![field] = decodeLegacyValue(routeToState[queryArg]);
					}
				});
			}
			if (pathnameField && routeToState[pathnameField]) {
				uiState[collectionName]!.menu![pathnameField] = routeToState[pathnameField];
			}
			return uiState;
		},
		stateToRoute: (uiState: UiState) => {
			const indexUiState = uiState[collectionName]!;
			const route = {} as RouteState;
			if (pathnameField) {
				route[pathnameField] = undefined;
			}
			if (indexUiState.query) {
				route.q = indexUiState.query;
			}
			if (indexUiState.page) {
				route.page = indexUiState.page.toString();
			}
			if (indexUiState.sortBy) {
				const sortBy = indexUiState.sortBy.split("/").at(-1);
				if (sortBy !== defaultSort) {
					route.sort = sortBy;
				}
			}
			if (indexUiState.menu) {
				if (queryArgsToMenuFields) {
					for (const [field, value] of Object.entries(indexUiState.menu)) {
						const queryarg = Object.entries(queryArgsToMenuFields).find(([_k, v]) => {
							return v === field;
						})?.[0];
						if (queryarg) {
							route[queryarg] = value;
						}
					}
				}
				if (pathnameField) {
					route[pathnameField] = indexUiState.menu[pathnameField];
				}
			}
			return route;
		},
	};
}
