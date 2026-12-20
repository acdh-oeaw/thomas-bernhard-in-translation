export type SearchParams = Record<string, Array<string> | string | undefined>;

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
