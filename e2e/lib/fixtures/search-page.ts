import type { Locator, Page } from "@playwright/test";

import { defaultLocale, type Locale } from "@/config/i18n.config";
import type { I18n } from "@/e2e/lib/fixtures/i18n";

interface FilterOption {
	label: string;
	count: number;
}

/** Shared by all pages which display search results, or filters: search, languages, works, translators. */
export class SearchPage {
	readonly page: Page;
	readonly locale: Locale;
	readonly i18n: I18n;
	readonly mainContent: Locator;
	readonly searchInput: Locator;
	readonly viewSwitch: Locator;
	readonly covers: Locator;
	readonly rows: Locator;
	readonly options: Locator;

	constructor(page: Page, locale = defaultLocale, i18n: I18n) {
		this.page = page;
		this.locale = locale;
		this.i18n = i18n;
		this.mainContent = page.getByRole("main");
		this.searchInput = page.getByRole("searchbox");
		this.viewSwitch = this.mainContent.locator("label").filter({ has: page.getByRole("switch") });
		/** Links to publications in cover view. */
		this.covers = this.mainContent.locator('ol a[href*="/publications/"]');
		/** Links to publications in table view. */
		this.rows = this.mainContent.locator('a[href*="/publications/"]:not(:has(img))');
		/** Languages and works in the sidebar. The first one resets the filter. */
		this.options = this.mainContent
			.getByRole("navigation", {
				name: new RegExp(
					`^(${i18n.t("InstantSearch.filter_by.language")}|${i18n.t("InstantSearch.filter_by.work")})$`,
				),
			})
			.getByRole("link");
	}

	goto(pathname: string) {
		return this.page.goto(`/${this.locale}${pathname}`, { waitUntil: "networkidle" });
	}

	getTotal(count: number): Locator {
		return this.mainContent.getByText(this.i18n.t("InstantSearch.result", { count }), {
			exact: true,
		});
	}

	getFilter(name: "language" | "contains_work_short_title" | "contains_translators_name"): Locator {
		return this.mainContent
			.getByText(this.i18n.t(`SearchPage.${name}`), { exact: true })
			.locator("xpath=following::ul[1]")
			.getByRole("link");
	}

	async getFilterOption(option: Locator): Promise<FilterOption> {
		/** Parentheses may be added via css, so they are only included in the accessible name. */
		const snapshot = await option.ariaSnapshot();
		const match = /"(?<label>.+?)\s*\((?<count>\d+)\)"/.exec(snapshot);

		if (match?.groups == null) {
			throw new Error(`Unexpected filter option "${snapshot}".`);
		}

		return { label: match.groups.label!, count: Number(match.groups.count) };
	}

	async selectSortOrder(order: "title:asc" | "year:asc" | "year:desc"): Promise<void> {
		await this.mainContent
			.getByRole("button", { name: this.i18n.t("InstantSearch.sort_by") })
			.click();
		await this.page
			.getByRole("option", { name: this.i18n.t(`InstantSearch.sort.${order}`) })
			.click();
	}

	/** Opens the language dropdown, which is displayed on the works and translators pages. */
	async openLanguages(): Promise<Locator> {
		await this.mainContent
			.getByRole("button", { name: this.i18n.t("InstantSearch.filter_by.language") })
			.click();
		return this.page.getByRole("option");
	}

	async getUrls(links: Locator): Promise<Array<string>> {
		return links.evaluateAll((elements) => {
			return elements.map((element) => {
				return element.getAttribute("href")!;
			});
		});
	}

	async getYears(): Promise<Array<number>> {
		const labels = await this.covers.allInnerTexts();

		return labels.map((label) => {
			return Number(/\((?<year>\d{4})[^()]*\)\s*$/.exec(label)?.groups?.year);
		});
	}
}
