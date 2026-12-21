import type { Locale as _Locale } from "@/config/i18n.config";
import type metadata from "@/content/en/metadata/index.json";

declare global {
	/** Other messages are extracted from source code, and have generated ids. */
	type Messages = { metadata: typeof metadata };
}

declare module "next-intl" {
	interface AppConfig {
		Locale: _Locale;
		Messages: Messages;
	}
}
