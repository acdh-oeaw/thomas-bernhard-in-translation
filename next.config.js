/** @typedef {import("next").NextConfig} NextConfig */

import localesPlugin from "@react-aria/optimize-locales-plugin";
import createI18nPlugin from "next-intl/plugin";

import { env } from "./config/env.config.js";

/** @type {NextConfig} */
const config = {
	/** Compression is handled by the traefik reverse proxy, see `.github/auto-deploy-values.yaml`. */
	compress: false,
	experimental: {
		agentUpgrade: false,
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
	/**
	 * Translations are provided via `LocalizedStringProvider`, so they can be removed from the client bundle.
	 *
	 * @see https://react-spectrum.adobe.com/react-aria/ssr.html#nextjs-app-router
	 */
	turbopack: localesPlugin.turbopack([
		{ condition: "browser", locales: [] },
		{ condition: { not: "browser" }, locales: ["de-DE", "en-US"] },
	]),
};

const withI18n = createI18nPlugin("./lib/i18n.ts");

export default withI18n(config);
