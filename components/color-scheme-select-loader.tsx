"use client";

import dynamic from "next/dynamic";

import { ColorSchemeSelectLoadingIndicator } from "@/components/color-scheme-select-loading-indicator";

export const ColorSchemeSelect = dynamic(
	() => {
		return import("@/components/color-scheme-select").then((module) => {
			return { default: module.ColorSchemeSelect };
		});
	},
	{
		loading: ColorSchemeSelectLoadingIndicator,
		ssr: false,
	},
);
