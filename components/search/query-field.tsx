"use client";

import { Search, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactNode, useEffect, useRef, useState, useTransition } from "react";
import { Button, Input, Label, SearchField } from "react-aria-components";

import { useRouter } from "@/lib/navigation";
import { createSearchHref, type SearchState } from "@/lib/search/params";

const delay = 250;

interface QueryFieldProps {
	pathname: string;
	state: SearchState;
}

export function QueryField(props: QueryFieldProps): ReactNode {
	const { pathname, state } = props;

	const t = useTranslations("InstantSearch");
	const router = useRouter();
	const [isPending, startTransition] = useTransition();

	/** Input which is not reflected in the url yet. */
	const [draft, setDraft] = useState<string | null>(null);
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

	if (draft === state.query) {
		setDraft(null);
	}

	useEffect(() => {
		return () => {
			clearTimeout(timer.current);
		};
	}, []);

	function search(query: string, delay: number) {
		setDraft(query);
		clearTimeout(timer.current);
		timer.current = setTimeout(() => {
			startTransition(() => {
				router.replace(createSearchHref(pathname, state, { query }), { scroll: false });
			});
		}, delay);
	}

	return (
		<SearchField
			aria-busy={isPending}
			/** Vertically align clear button. */
			className="flex items-center"
			onChange={(query) => {
				search(query, delay);
			}}
			value={draft ?? state.query}
		>
			<Search size={20} />
			<Label className="sr-only">{t("query_label")}</Label>
			<Input
				className="mx-2 rounded-xs border-2 bg-[field] p-1 pl-2"
				placeholder={t("query_placeholder")}
			/>
			<Button
				onPress={() => {
					search("", 0);
				}}
			>
				<span className="sr-only">{t("clear_query")}</span>
				<X className="not-sr-only" size={20} />
			</Button>
		</SearchField>
	);
}
