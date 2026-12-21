import type { ReactNode } from "react";

interface PageTitleProps {
	children: ReactNode;
}

export function PageTitle(props: PageTitleProps): ReactNode {
	const { children } = props;

	return (
		<h1 className="font-heading text-4xl leading-tight font-semibold tracking-tighter text-balance text-neutral-950 md:text-5xl md:leading-none dark:text-neutral-0">
			{children}
		</h1>
	);
}
