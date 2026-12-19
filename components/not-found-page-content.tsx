"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { MainContent } from "@/components/main-content";
import { PageTitle } from "@/components/ui/page-title";

/**
 * Must be a client component, because server components rendered in `not-found.tsx` don't have access
 * to the locale provided via `setRequestLocale`, and would opt every page into dynamic rendering.
 */
export function NotFoundPageContent(): ReactNode {
	const t = useTranslations("NotFoundPage");

	return (
		<MainContent className="container py-8">
			<PageTitle>{t("title")}</PageTitle>
		</MainContent>
	);
}
