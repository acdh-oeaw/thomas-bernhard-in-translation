"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { LoadingIndicator } from "@/components/loading-indicator";
import { MainContent } from "@/components/main-content";

/**
 * Must be a client component, because server components rendered in `loading.tsx` don't have access
 * to the locale provided via `setRequestLocale`, and would opt every page into dynamic rendering.
 */
export default function Loading(): ReactNode {
	const t = useTranslations("Loading");

	return (
		<MainContent className="container py-8">
			<LoadingIndicator aria-label={t("loading")} />
		</MainContent>
	);
}
