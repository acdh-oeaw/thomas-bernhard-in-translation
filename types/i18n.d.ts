import type { Locale as _Locale } from "@/config/i18n.config";
import type metadata from "@/content/en/metadata/index.json";
import type messages from "@/messages/en.json";

declare global {
	type Messages = typeof messages & { metadata: typeof metadata };
}

declare module "next-intl" {
	interface AppConfig {
		Locale: _Locale;
		Messages: Messages;
	}
}
