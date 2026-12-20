import { getExtracted } from "next-intl/server";
import { notFound } from "next/navigation";
import { type ReactNode, Suspense } from "react";

import { BernhardWorkLink } from "@/components/bernhard-links";
import { InlineList } from "@/components/inline-list";
import { LanguageLink } from "@/components/language-link";
import { LoadingIndicator } from "@/components/loading-indicator";
import { MainContent } from "@/components/main-content";
import { ClickablePublicationThumbnail, PublicationCover } from "@/components/publication-cover";
import { PublisherLink } from "@/components/publisher-link";
import { TranslatorLink } from "@/components/translator-link";
import { getPublication, getSameLanguagePublications } from "@/lib/data";
import { getCategoryLabels } from "@/lib/get-category-labels";
import { getLanguageLabels } from "@/lib/get-language-labels";
import type { Publication, Translator } from "@/lib/model";

import { NameValue, PublicationDetails } from "./PublicationDetails";

interface PublicationPageProps {
	params: Promise<{
		id: string;
	}>;
}

// extract all unique translators, and the indices of their translations within this publication
function translatorIndices(pub: Publication): Array<[Translator, Array<number>]> {
	return pub.contains.reduce<Array<[Translator, Array<number>]>>((acc, translation, i) => {
		translation.translators.forEach((translator) => {
			const tupel = acc.find((candidate) => {
				return candidate[0].id === translator.id;
			});
			if (tupel === undefined) {
				acc.push([translator, [i]]);
			} else {
				tupel[1].push(i);
			}
		});
		return acc;
	}, []);
}

export default async function PublicationPage(props: PublicationPageProps) {
	const { id } = await props.params;

	const t = await getExtracted();
	const categoryLabels = await getCategoryLabels();
	const languageLabels = await getLanguageLabels();
	const loadingLabel = t("Loading");
	const pub = await getPublication(id);
	if (!pub) {
		return notFound();
	}

	// array of (Publication) promises
	const earlier = pub.parents?.map((id) => {
		return getPublication(id);
	});

	// array of (Publication) promises
	const later = pub.later?.map((id) => {
		return getPublication(id);
	});

	const translatorInfo = translatorIndices(pub);
	// don't show translator/translation indices when all translations are authored by all translators
	const showIndices = translatorInfo.some(([_t, is]) => {
		return is.length !== pub.contains.length;
	});

	return (
		<MainContent className="mx-auto w-fit max-w-fit p-8">
			<h1 className="max-w-(--breakpoint-lg) text-3xl font-bold">{pub.title}</h1>
			<p className="py-3 lowercase italic">
				{Array.from(
					new Set(
						pub.contains.flatMap((t) => {
							return t.work.category ?? [];
						}),
					),
				)
					.map((cat) => {
						return categoryLabels[cat];
					})
					.join(" / ")}
			</p>
			<div className="m-auto justify-center gap-8 py-4 md:flex md:flex-row">
				<div className="relative mt-4 h-full grow basis-1 md:max-w-[30vw]">
					<PublicationCover className="object-left-top" publication={pub} />
				</div>
				<div className="max-w-prose grow basis-1">
					<PublicationDetails>
						<NameValue name={t("language")}>
							<LanguageLink language={pub.language} />
						</NameValue>
						<NameValue name={t("contains translations by")}>
							{translatorInfo.length ? (
								<InlineList separator=" / ">
									{translatorInfo.map((t, i) => {
										return (
											<span key={i} className="text-nowrap">
												<TranslatorLink translator={t[0]} />
												{showIndices ? <sup>{i + 1}</sup> : null}
											</span>
										);
									})}
								</InlineList>
							) : (
								<span className="italic">
									{t({ id: "publication.unknown-translators", message: "unknown" })}
								</span>
							)}
						</NameValue>
						<NameValue name={t("published by")}>
							<PublisherLink publisher={pub.publisher} /> {pub.publication_details}
						</NameValue>
						<NameValue name={t("publication year")}>{pub.year_display ?? pub.year}</NameValue>
					</PublicationDetails>
					<NameValue name={t("contains translations")}>
						<InlineList separator=" / ">
							{pub.contains.map((tr, itranslation) => {
								return (
									<span key={itranslation}>
										{tr.title ? (
											tr.title
										) : (
											<span className="italic">{t("translation title unknown")}</span>
										)}
										<sup>
											{showIndices
												? translatorInfo
														.reduce<Array<number>>((acc, [_t, is], itranslator) => {
															return is.includes(itranslation) ? [...acc, itranslator + 1] : acc;
														}, [])
														.join(",")
												: null}
										</sup>{" "}
										[
										<BernhardWorkLink
											key={tr.work.id}
											display_title={tr.work_display_title}
											work={tr.work}
										/>
										]
									</span>
								);
							})}
						</InlineList>
					</NameValue>
				</div>
			</div>

			{earlier ? (
				<>
					<h2 className="pt-10 font-bold lowercase">{t("earlier publications")}</h2>
					<Suspense fallback={<LoadingIndicator aria-label={loadingLabel} className="p-4" />}>
						<PublicationThumbnails className="flex flex-wrap" publications={Promise.all(earlier)} />
					</Suspense>
				</>
			) : null}

			{later ? (
				<>
					<h2 className="pt-10 font-bold lowercase">{t("later editions")}</h2>
					<Suspense fallback={<LoadingIndicator aria-label={loadingLabel} className="p-4" />}>
						<PublicationThumbnails className="flex flex-wrap" publications={Promise.all(later)} />
					</Suspense>
				</>
			) : null}

			<section>
				<h2 className="pt-10 font-bold lowercase">
					{t("more in")} {languageLabels[pub.language] ?? pub.language}
				</h2>
				<Suspense fallback={<LoadingIndicator aria-label={loadingLabel} className="p-4" />}>
					<PublicationThumbnails className="flex" publications={getSameLanguagePublications(pub)} />
				</Suspense>
			</section>
		</MainContent>
	);
}

interface PublicationThumbnailsProps {
	className: string;
	publications: Promise<Array<Publication | null>>;
}

async function PublicationThumbnails(props: PublicationThumbnailsProps): Promise<ReactNode> {
	const { className, publications } = props;

	return (
		<div className={className}>
			{(await publications).map((publication) => {
				if (publication == null) {
					return null;
				}

				return (
					<div key={publication.id} className="size-44 p-4">
						<ClickablePublicationThumbnail publication={publication} />
					</div>
				);
			})}
		</div>
	);
}
