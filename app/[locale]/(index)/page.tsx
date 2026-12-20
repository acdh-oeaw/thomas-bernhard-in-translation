import { getExtracted } from "next-intl/server";

import { MainContent } from "@/components/main-content";
import { PublicationGrid } from "@/components/publication-grid";
import { getPublications } from "@/lib/data";

export default async function IndexPage() {
	const t = await getExtracted();

	const pubs = await getPublications({
		// filter non-erstpublikationen and missing cover assets
		filter_by: "erstpublikation:true && has_image:true",
		q: "*",
		sort_by: "_rand:asc",
	});
	return (
		<MainContent>
			<section className="mx-auto grid w-full max-w-(--breakpoint-lg) items-start justify-items-center gap-3 px-4 py-8 text-center md:py-12">
				<h1 className="sr-only">{t("Thomas Bernhard in Translation")}</h1>
				<PublicationGrid publications={pubs} />
			</section>
		</MainContent>
	);
}
