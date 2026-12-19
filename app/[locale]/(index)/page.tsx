import type { Metadata, ResolvingMetadata } from "next";
import { getTranslations } from "next-intl/server";

import { MainContent } from "@/components/main-content";
import { PublicationGrid } from "@/components/publication-grid";
import { getPublications } from "@/lib/data";

export async function generateMetadata(
	_props: Record<string, never>,
	_parent: ResolvingMetadata,
): Promise<Metadata> {
	const _t = await getTranslations("IndexPage");

	const metadata: Metadata = {
		/**
		 * Fall back to `title.default` from `layout.tsx`.
		 *
		 * @see https://nextjs.org/docs/app/api-reference/functions/generate-metadata#title
		 */
		// title: undefined,
	};

	return metadata;
}

export default async function IndexPage() {
	const t = await getTranslations("IndexPage");

	const pubs = await getPublications({
		// filter non-erstpublikationen and missing cover assets
		filter_by: "erstpublikation:true && has_image:true",
		q: "*",
		sort_by: "_rand:asc",
	});
	return (
		<MainContent>
			<section className="mx-auto grid w-full max-w-(--breakpoint-lg) items-start justify-items-center gap-3 px-4 py-8 text-center md:py-12">
				<h1 className="sr-only">{t("title")}</h1>
				<div className="mx-auto w-full max-w-(--breakpoint-md) text-lg text-pretty text-on-muted sm:text-xl">
					{t("lead-in")}
				</div>
				<PublicationGrid publications={pubs} />
			</section>
		</MainContent>
	);
}
