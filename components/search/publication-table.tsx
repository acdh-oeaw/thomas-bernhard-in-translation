import type { ReactNode } from "react";

import { InlineList } from "@/components/inline-list";
import { ClickablePublicationThumbnail } from "@/components/publication-cover";
import { PublicationLink } from "@/components/publication-link";
import { getLanguageLabels } from "@/lib/get-language-labels";
import type { Publication } from "@/lib/model";

interface PublicationTableProps {
	publications: Array<Publication>;
}

export async function PublicationTable(props: PublicationTableProps): Promise<ReactNode> {
	const { publications } = props;

	const languageLabels = await getLanguageLabels();

	return publications.map((publication) => {
		const translators = new Set(
			publication.contains.flatMap((translation) => {
				return translation.translators.map((translator) => {
					return translator.name;
				});
			}),
		);

		return (
			<div key={publication.id} className="grid grid-cols-[12rem_1fr] items-center gap-2 px-4 py-6">
				<div className="size-44">
					<ClickablePublicationThumbnail publication={publication} />
				</div>
				<div className="flex flex-col">
					<div className="text-xl">
						<PublicationLink publication={publication} /> ({publication.year_display})
					</div>
					<div>
						<InlineList limit={3} separator=" / ">
							{publication.contains.map((translation, index) => {
								return (
									<span key={index} className="italic">
										{translation.work.title}
									</span>
								);
							})}
						</InlineList>
					</div>
					<div>
						<InlineList limit={3} separator=" / ">
							{Array.from(translators, (name) => {
								return <span key={name}>{name}</span>;
							})}
						</InlineList>
					</div>
					<div className="lowercase">
						{languageLabels[publication.language] ?? publication.language}
					</div>
				</div>
			</div>
		);
	});
}
