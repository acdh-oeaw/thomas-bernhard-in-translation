import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { unstable_extractMessages as extractMessages } from "next-intl/extractor";

import { messages, srcPath } from "../config/messages.config.ts";

/** Checks that message files are in sync with the source code, and that all messages are translated. */

const filePaths = messages.locales.map((locale) => {
	return join(messages.path, `${locale}.po`);
});

function readMessages(): Promise<Array<string>> {
	return Promise.all(
		filePaths.map((filePath) => {
			return readFile(filePath, { encoding: "utf-8" });
		}),
	);
}

const before = await readMessages();
await extractMessages({ messages, srcPath });
const after = await readMessages();

const errors: Array<string> = [];

for (const [index, filePath] of filePaths.entries()) {
	if (before[index] !== after[index]) {
		errors.push(`${filePath} was outdated, and has been updated.`);
	}

	for (const match of after[index]!.matchAll(/^msgid (?<source>".+")\nmsgstr ""$(?!\n")/gm)) {
		errors.push(`${filePath} is missing a translation for ${match.groups!.source!}.`);
	}
}

if (errors.length > 0) {
	console.error(errors.join("\n"));
	process.exitCode = 1;
}
