/** @typedef {import("next").NextConfig} NextConfig */

import localesPlugin from "@react-aria/optimize-locales-plugin";
import createI18nPlugin from "next-intl/plugin";

import { env } from "./config/env.config.js";
import { locales } from "./config/i18n.config.ts";
import { messages, srcPath } from "./config/messages.config.ts";

const languages = locales.map((locale) => {
	return new Intl.Locale(locale).language;
});

/** @type {NextConfig} */
const config = {
	/** Compression is handled by the traefik reverse proxy, see `.github/auto-deploy-values.yaml`. */
	compress: false,
	experimental: {
		agentUpgrade: false,
		/** Required because the root layout is in the `[locale]` segment. */
		globalNotFound: true,
	},
	logging: {
		fetches: {
			fullUrl: true,
		},
	},
	output: env.BUILD_MODE,
	typescript: {
		ignoreBuildErrors: true,
	},
	turbopack: {
		rules: {
			/**
			 * Only include translations for supported languages.
			 *
			 * These are not provided via `LocalizedStringProvider`, because it needs an inline script, which
			 * is not executed when next.js renders the not-found page on the client.
			 *
			 * @see https://react-spectrum.adobe.com/react-aria/ssr.html#nextjs-app-router
			 */
			...localesPlugin.turbopack({ locales: languages }).rules,
			"*.css": {
				loaders: ["@tailwindcss/turbopack"],
			},
		},
	},
};

const withI18n = createI18nPlugin({
	experimental: {
		extract: true,
		messages,
		srcPath,
	},
	requestConfig: "./lib/i18n.ts",
});

export default withI18n(config);
