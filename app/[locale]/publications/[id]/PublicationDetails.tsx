import type { ReactNode } from "react";

interface NameValueProps {
	name: string;
	children: ReactNode;
}

export function NameValue(props: NameValueProps): ReactNode {
	return (
		<>
			<dt className="pt-4 text-xs text-gray-400 uppercase italic">{props.name}</dt>
			<dd>{props.children}</dd>
		</>
	);
}

interface PublicationDetailsProps {
	children: ReactNode;
}

export function PublicationDetails(props: PublicationDetailsProps): ReactNode {
	const { children } = props;

	return <dl>{children}</dl>;
}
