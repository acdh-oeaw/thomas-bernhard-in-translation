import { getExtracted } from "next-intl/server";

import type { Category } from "@/lib/model";

export async function getCategoryLabels(): Promise<Record<Category, string>> {
	const t = await getExtracted();

	return {
		adaptations: t("adaptations"),
		autobiography: t("autobiography"),
		drama: t("drama & libretti"),
		novellas: t("novellas & short prose"),
		novels: t("novels"),
		other: t("letters, speeches, interviews & other writings"),
		poetry: t("poetry"),
	};
}
