import { defineConfig } from "oxlint";

export default defineConfig({
	plugins: ["typescript", "unicorn", "oxc", "import", "react", "jsx-a11y", "nextjs"],
	categories: {
		correctness: "error",
	},
	options: {
		reportUnusedDisableDirectives: "warn",
		typeAware: true,
	},
	env: {
		browser: true,
		node: true,
	},
	ignorePatterns: ["content/**", "public/**"],
	rules: {
		"arrow-body-style": ["error", "always"],
		eqeqeq: ["error", "always", { null: "ignore" }],
		"no-console": ["warn", { allow: ["warn", "error"] }],
		"no-param-reassign": "error",
		"no-restricted-imports": [
			"error",
			{ name: "next/image", message: "Please use @/components/image instead." },
			{ name: "next/link", message: "Please use @/components/link instead." },
			{
				name: "next/navigation",
				importNames: ["redirect", "permanentRedirect", "useRouter", "usePathname"],
				message: "Please use @/lib/navigation instead.",
			},
			{ name: "next/router", message: "Please use @/lib/navigation instead." },
		],
		"prefer-const": "error",
		"prefer-template": "error",

		"typescript/array-type": ["error", { default: "generic" }],
		"typescript/consistent-type-imports": ["error", { fixStyle: "inline-type-imports" }],
		"typescript/no-deprecated": "warn",
		"typescript/no-explicit-any": "error",
		"typescript/no-misused-promises": "error",
		"typescript/no-unnecessary-condition": "error",
		"typescript/switch-exhaustiveness-check": "error",

		"import/no-duplicates": ["error", { preferInline: true }],

		/** Safari removes list semantics from lists without list style. */
		"jsx-a11y/no-redundant-roles": ["error", { ul: ["list"], ol: ["list"] }],

		"react/button-has-type": "error",
		"react/jsx-key": ["error", { checkFragmentShorthand: true }],
		"react/rules-of-hooks": "error",
	},
});
