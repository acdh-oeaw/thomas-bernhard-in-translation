import { getExtracted } from "next-intl/server";

interface PublisherLinkProps {
	publisher?: string;
}

export async function PublisherLink(props: PublisherLinkProps) {
	const t = await getExtracted();
	return props.publisher ?? t("unknown");
}
