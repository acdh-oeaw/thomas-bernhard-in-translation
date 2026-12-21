import { useExtracted } from "next-intl";
import type { ReactNode } from "react";

import { ColorSchemeSelect } from "@/components/color-scheme-select-loader";
import type { ColorScheme } from "@/lib/color-scheme-script";

export function ColorSchemeSwitcher(): ReactNode {
	const t = useExtracted();

	const items: Record<ColorScheme | "system", string> = {
		system: t("System"),
		light: t("Light"),
		dark: t("Dark"),
	};

	return <ColorSchemeSelect items={items} label={t("Change color scheme")} />;
}
