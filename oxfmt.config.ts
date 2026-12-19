import { defineConfig } from "oxfmt";

export default defineConfig({
	printWidth: 100,
	proseWrap: "always",
	tabWidth: 2,
	useTabs: true,
	ignorePatterns: ["AGENTS.md", "content/**", "public/**", "pnpm-lock.yaml", "**/*.toml"],
	sortImports: {
		groups: [
			"side_effect",
			"builtin",
			"external",
			["internal", "subpath"],
			["parent", "sibling", "index"],
			"unknown",
		],
		newlinesBetween: true,
	},
	sortPackageJson: false,
	sortTailwindcss: {
		functions: ["cn", "styles"],
		stylesheet: "./styles/index.css",
	},
});
