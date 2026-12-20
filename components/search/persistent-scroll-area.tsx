"use client";

import { type ReactNode, useLayoutEffect, useRef } from "react";

interface ScrollState {
	hasFocus: boolean;
	id: string;
	scrollTop: number;
}

let previous: ScrollState | null = null;

interface PersistentScrollAreaProps {
	children: ReactNode;
	className?: string;
	id: string;
}

/**
 * Navigating to a different dynamic segment, e.g. from `/languages/en` to `/languages/fr`, mounts a
 * new page. This keeps the scroll position, and focus on the selected link, when the same list is
 * mounted again in the same commit.
 */
export function PersistentScrollArea(props: PersistentScrollAreaProps): ReactNode {
	const { children, className, id } = props;

	const ref = useRef<HTMLDivElement>(null);

	useLayoutEffect(() => {
		const element = ref.current;

		if (element == null) {
			return undefined;
		}

		if (previous?.id === id) {
			element.scrollTop = previous.scrollTop;

			if (previous.hasFocus) {
				element.querySelector<HTMLElement>("[aria-current]")?.focus({ preventScroll: true });
			}
		}

		return () => {
			previous = {
				hasFocus: element.contains(document.activeElement),
				id,
				scrollTop: element.scrollTop,
			};

			queueMicrotask(() => {
				previous = null;
			});
		};
	}, [id]);

	return (
		<div ref={ref} className={className}>
			{children}
		</div>
	);
}
