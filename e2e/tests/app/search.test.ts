import { defaultLocale } from "@/config/i18n.config";
import { expect, test } from "@/e2e/lib/test";

/**
 * Publications can change at any time, so these tests don't rely on specific ones, but check that
 * filters, counts and results are consistent.
 */

const pageSize = 20;

test.describe("search query", () => {
	test("should encode search query once", async ({ createSearchPage, page }) => {
		const { searchPage } = await createSearchPage(defaultLocale);
		await searchPage.goto("/search");
		await searchPage.searchInput.fill("alte meister");
		await expect(page).toHaveURL("/en/search?q=alte%20meister");
	});

	test("should support percent sign", async ({ createSearchPage }) => {
		const { searchPage } = await createSearchPage(defaultLocale);
		const response = await searchPage.goto("/search?q=100%25");
		expect(response?.status()).toBe(200);
		await expect(searchPage.searchInput).toHaveValue("100%");
	});

	test("should support previously shared links with double encoding", async ({
		createSearchPage,
	}) => {
		const { searchPage } = await createSearchPage(defaultLocale);
		await searchPage.goto("/search?q=alte%2520meister");
		await expect(searchPage.searchInput).toHaveValue("alte meister");
	});

	test("should display same results when typing and when opening link", async ({
		createSearchPage,
		page,
	}) => {
		const { searchPage } = await createSearchPage(defaultLocale);
		await searchPage.goto("/search");
		const all = await searchPage.getUrls(searchPage.covers);

		await searchPage.searchInput.fill("frost");
		await expect(page).toHaveURL("/en/search?q=frost");
		await expect
			.poll(() => {
				return searchPage.getUrls(searchPage.covers);
			})
			.not.toEqual(all);
		/** There are no results while a new search is loading. */
		await expect(searchPage.covers.first()).toBeVisible();
		await page.waitForLoadState("networkidle");
		const results = await searchPage.getUrls(searchPage.covers);
		expect(results.length).toBeGreaterThan(0);

		await searchPage.goto("/search?q=frost");
		expect(await searchPage.getUrls(searchPage.covers)).toEqual(results);
	});

	test("should display message when there are no results", async ({ createSearchPage }) => {
		const { searchPage } = await createSearchPage(defaultLocale);
		await searchPage.goto("/search?q=zzzzqqqq");
		await expect(searchPage.getTotal(0)).toBeVisible();
		await expect(searchPage.covers).toHaveCount(0);
	});

	test("should render results on the server", async ({ request }) => {
		const response = await request.get("/en/search?q=frost");
		expect(await response.text()).toContain('href="/en/publications/');
	});
});

test.describe("sort order", () => {
	test("should display oldest publications first by default", async ({ createSearchPage }) => {
		const { searchPage } = await createSearchPage(defaultLocale);
		await searchPage.goto("/search");
		const years = await searchPage.getYears();
		expect(years).toHaveLength(pageSize);
		expect(years).toEqual(
			years.toSorted((a, b) => {
				return a - b;
			}),
		);
	});

	test("should change sort order", async ({ createSearchPage, page }) => {
		const { searchPage } = await createSearchPage(defaultLocale);
		await searchPage.goto("/search");
		const oldest = await searchPage.getUrls(searchPage.covers);

		await searchPage.selectSortOrder("year:desc");
		await expect(page).toHaveURL("/en/search?sort=year%3Adesc");
		await expect
			.poll(() => {
				return searchPage.getUrls(searchPage.covers);
			})
			.not.toEqual(oldest);
		await expect(searchPage.covers.first()).toBeVisible();
		const years = await searchPage.getYears();
		expect(years).toEqual(
			years.toSorted((a, b) => {
				return b - a;
			}),
		);

		const newest = await searchPage.getUrls(searchPage.covers);
		await page.reload({ waitUntil: "networkidle" });
		expect(await searchPage.getUrls(searchPage.covers)).toEqual(newest);

		await searchPage.selectSortOrder("year:asc");
		await expect(page).toHaveURL("/en/search");
		await expect
			.poll(() => {
				return searchPage.getUrls(searchPage.covers);
			})
			.toEqual(oldest);
	});
});

test.describe("filters", () => {
	for (const [name, param] of [
		["contains_work_short_title", "work"],
		["language", "language"],
		["contains_translators_name", "translator"],
	] as const) {
		test(`should filter by ${param}`, async ({ createSearchPage, page }) => {
			const { searchPage } = await createSearchPage(defaultLocale);
			await searchPage.goto("/search");
			const filter = searchPage.getFilter(name);
			await expect(filter).toHaveCount(10);
			const { count, label } = await searchPage.getFilterOption(filter.nth(1));

			await filter.nth(1).click();
			await expect(page).toHaveURL(new RegExp(`/en/search\\?${param}=[^&]+$`));
			await expect(searchPage.getTotal(count)).toBeVisible();
			/** Other options are still available. */
			await expect(filter).toHaveCount(10);

			await page.reload({ waitUntil: "networkidle" });
			await expect(searchPage.getTotal(count)).toBeVisible();

			await filter.filter({ hasText: label }).first().click();
			await expect(page).toHaveURL("/en/search");
		});
	}

	test("should combine filters", async ({ createSearchPage, page }) => {
		const { searchPage } = await createSearchPage(defaultLocale);
		await searchPage.goto("/search");
		const languages = searchPage.getFilter("language");
		const works = searchPage.getFilter("contains_work_short_title");

		const language = await searchPage.getFilterOption(languages.first());
		await languages.first().click();
		await expect(searchPage.getTotal(language.count)).toBeVisible();
		await page.waitForLoadState("networkidle");

		const work = await searchPage.getFilterOption(works.first());
		expect(work.count).toBeLessThanOrEqual(language.count);
		await works.first().click();
		await expect(page).toHaveURL(/language=/);
		await expect(page).toHaveURL(/work=/);
		await expect(searchPage.getTotal(work.count)).toBeVisible();
	});

	test("should display more options", async ({ createSearchPage, page }) => {
		const { i18n, searchPage } = await createSearchPage(defaultLocale);
		await searchPage.goto("/search");
		const filter = searchPage.getFilter("language");
		await expect(filter).toHaveCount(10);
		await page
			.getByRole("button", { name: i18n.t("SearchPage.show more"), exact: true })
			.nth(1)
			.click();
		await expect(filter).toHaveCount(25);
	});

	test("should keep selected filter when there are no results", async ({
		createSearchPage,
		page,
	}) => {
		const { searchPage } = await createSearchPage(defaultLocale);
		await searchPage.goto("/search?q=zzzzqqqq&language=es");
		const filter = searchPage.getFilter("language");
		await expect(filter).toHaveCount(1);
		await expect(filter).toHaveAttribute("aria-current", "true");
		expect((await searchPage.getFilterOption(filter)).count).toBe(0);

		await filter.click();
		await expect(page).toHaveURL("/en/search?q=zzzzqqqq");
	});

	test("should go back to first page", async ({ createSearchPage, page }) => {
		const { searchPage } = await createSearchPage(defaultLocale);
		await searchPage.goto("/search?page=2");
		const filter = searchPage.getFilter("language");
		const { count } = await searchPage.getFilterOption(filter.first());
		await filter.first().click();
		await expect(page).toHaveURL(/\/en\/search\?language=[^&]+$/);
		await expect(searchPage.getTotal(count)).toBeVisible();
		await expect(searchPage.covers).toHaveCount(Math.min(count, pageSize));
	});

	test("should restore previous filter with back button", async ({ createSearchPage, page }) => {
		const { searchPage } = await createSearchPage(defaultLocale);
		await searchPage.goto("/search");
		const initial = await searchPage.getUrls(searchPage.covers);
		const filter = searchPage.getFilter("language");
		const { count } = await searchPage.getFilterOption(filter.first());
		await filter.first().click();
		await expect(page).toHaveURL(/language=/);
		await expect(searchPage.getTotal(count)).toBeVisible();

		await page.goBack();
		await expect(page).toHaveURL("/en/search");
		await expect(searchPage.getTotal(count)).toBeHidden();
		await expect
			.poll(() => {
				return searchPage.getUrls(searchPage.covers);
			})
			.toEqual(initial);
	});

	test("should keep filters when switching locale", async ({ createSearchPage, page }) => {
		const { searchPage } = await createSearchPage(defaultLocale);
		await searchPage.goto("/search?q=frost&language=es");
		await page.getByRole("banner").locator('a[href^="/de"][hreflang="de"]').first().click();
		await expect(page).toHaveURL(/\/de\/search\?/);
		await expect(page).toHaveURL(/q=frost/);
		await expect(page).toHaveURL(/language=es/);
	});
});

test.describe("results", () => {
	test("should load more results when scrolling in cover view", async ({ createSearchPage }) => {
		const { searchPage } = await createSearchPage(defaultLocale);
		await searchPage.goto("/search");
		const initial = await searchPage.getUrls(searchPage.covers);
		expect(initial).toHaveLength(pageSize);

		await searchPage.covers.last().scrollIntoViewIfNeeded();
		await searchPage.covers.last().hover();
		await searchPage.page.mouse.wheel(0, 2000);
		await expect
			.poll(() => {
				return searchPage.covers.count();
			})
			.toBeGreaterThan(pageSize);

		const urls = await searchPage.getUrls(searchPage.covers);
		expect(urls.slice(0, pageSize)).toEqual(initial);
		expect(new Set(urls).size).toBe(urls.length);
	});

	test("should keep loaded results when returning from publication", async ({
		createSearchPage,
		page,
	}) => {
		const { searchPage } = await createSearchPage(defaultLocale);
		await searchPage.goto("/search");
		await searchPage.covers.last().hover();
		await page.mouse.wheel(0, 2000);
		await expect
			.poll(() => {
				return searchPage.covers.count();
			})
			.toBeGreaterThan(pageSize);
		await searchPage.covers.nth(pageSize).click();
		await expect(page).toHaveURL(/\/en\/publications\/\d+$/);
		await page.goBack();
		await expect(page).toHaveURL(/\/en\/search/);
		await expect
			.poll(() => {
				return searchPage.covers.count();
			})
			.toBeGreaterThan(pageSize);
	});

	test("should paginate in table view", async ({ createSearchPage, page }) => {
		const { searchPage } = await createSearchPage(defaultLocale);
		await searchPage.goto("/search");
		await searchPage.viewSwitch.click();
		await expect(searchPage.rows).toHaveCount(pageSize);
		const first = await searchPage.getUrls(searchPage.rows);

		await page.getByRole("link", { name: "Page 2", exact: true }).first().click();
		await expect(page).toHaveURL("/en/search?view=table&page=2");
		await expect
			.poll(() => {
				return searchPage.getUrls(searchPage.rows);
			})
			.not.toEqual(first);
		await expect(searchPage.rows.first()).toBeVisible();
		const second = await searchPage.getUrls(searchPage.rows);
		expect(new Set([...first, ...second]).size).toBe(2 * pageSize);
	});
});

test.describe("languages page", () => {
	test("should filter by language", async ({ createSearchPage, page }) => {
		const { searchPage } = await createSearchPage(defaultLocale);
		await searchPage.goto("/languages");
		await expect(searchPage.options.first()).toHaveAttribute("aria-current", "true");
		const count = await searchPage.options.count();

		await searchPage.options.nth(1).click();
		await expect(page).toHaveURL(/\/en\/languages\/[a-z_]+$/);
		await expect(searchPage.options.nth(1)).toHaveAttribute("aria-current", "true");
		await expect(searchPage.options).toHaveCount(count);

		await searchPage.options.first().click();
		await expect(page).toHaveURL("/en/languages");
		await expect(searchPage.options.first()).toHaveAttribute("aria-current", "true");
	});

	test("should keep focus and scroll position when selecting an option", async ({
		createSearchPage,
		page,
	}) => {
		const { searchPage } = await createSearchPage(defaultLocale);
		await searchPage.goto("/languages");
		const option = searchPage.options.last();
		await option.focus();
		const before = await option.boundingBox();
		await page.keyboard.press("Enter");
		await expect(page).toHaveURL(/\/en\/languages\/[a-z_]+$/);
		await expect(option).toBeFocused();
		expect(await option.boundingBox()).toEqual(before);
	});

	test("should search in language", async ({ createSearchPage, page }) => {
		const { searchPage } = await createSearchPage(defaultLocale);
		await searchPage.goto("/languages/es");
		await searchPage.searchInput.pressSequentially("alte meister", { delay: 50 });
		await expect(page).toHaveURL("/en/languages/es?q=alte%20meister");
		await expect(searchPage.searchInput).toHaveValue("alte meister");
		await expect(searchPage.searchInput).toBeFocused();
	});

	test("should display same results as search page", async ({ createSearchPage }) => {
		const { searchPage } = await createSearchPage(defaultLocale);
		await searchPage.goto("/languages/en");
		const results = await searchPage.getUrls(searchPage.covers);
		expect(results.length).toBeGreaterThan(0);
		await searchPage.goto("/search?language=en");
		expect(await searchPage.getUrls(searchPage.covers)).toEqual(results);
	});
});

test.describe("view", () => {
	test("should store view in url", async ({ createSearchPage, page }) => {
		const { searchPage } = await createSearchPage(defaultLocale);
		await searchPage.goto("/languages");
		await searchPage.viewSwitch.click();
		await expect(page).toHaveURL("/en/languages?view=table");
		await expect(searchPage.rows).toHaveCount(pageSize);
		const first = await searchPage.getUrls(searchPage.rows);

		await page.getByRole("link", { name: "Page 2", exact: true }).first().click();
		await expect(page).toHaveURL("/en/languages?view=table&page=2");
		await expect
			.poll(() => {
				return searchPage.getUrls(searchPage.rows);
			})
			.not.toEqual(first);

		await searchPage.options.nth(1).click();
		await expect(page).toHaveURL(/\/en\/languages\/[a-z_]+\?view=table$/);

		await page.reload({ waitUntil: "networkidle" });
		await expect(page.getByRole("switch")).toBeChecked();
		await expect(searchPage.rows.first()).toBeVisible();
	});

	test("should display all results up to page in url in cover view", async ({
		createSearchPage,
	}) => {
		const { searchPage } = await createSearchPage(defaultLocale);
		await searchPage.goto("/languages?page=3");
		expect(await searchPage.covers.count()).toBeGreaterThanOrEqual(3 * pageSize);
	});
});

test.describe("works page", () => {
	test("should display first page of results when selecting a work", async ({
		createSearchPage,
		page,
	}) => {
		const { searchPage } = await createSearchPage(defaultLocale);
		await searchPage.goto("/works/novellas");
		await searchPage.options.last().click();
		await expect(page).toHaveURL(/\/en\/works\/novellas\/\d+$/);
		await page.waitForLoadState("networkidle");
		await expect(page).toHaveURL(/\/en\/works\/novellas\/\d+$/);
		await expect(searchPage.covers.first()).toBeVisible();
	});

	test("should filter by work and language", async ({ createSearchPage, page }) => {
		const { searchPage } = await createSearchPage(defaultLocale);
		await searchPage.goto("/works/novels");
		await searchPage.options.nth(1).click();
		await expect(page).toHaveURL(/\/en\/works\/novels\/\d+$/);
		await page.waitForLoadState("networkidle");

		const languages = await searchPage.openLanguages();
		const { count } = await searchPage.getFilterOption(languages.nth(1));
		await languages.nth(1).click();
		await expect(page).toHaveURL(/\/en\/works\/novels\/\d+\?language=[a-z_]+$/);
		await expect(searchPage.getTotal(count)).toBeVisible();

		await page.reload({ waitUntil: "networkidle" });
		await expect(searchPage.getTotal(count)).toBeVisible();
	});
});

test.describe("translators page", () => {
	test("should filter translators by language", async ({ createSearchPage, page }) => {
		const { searchPage } = await createSearchPage(defaultLocale);
		await searchPage.goto("/translators");
		const translators = searchPage.mainContent.locator('a[href*="translator="]');
		const all = await searchPage.getUrls(translators);

		const languages = await searchPage.openLanguages();
		await languages.nth(1).click();
		await expect(page).toHaveURL(/\/en\/translators\?language=[a-z_]+$/);
		await expect
			.poll(() => {
				return translators.count();
			})
			.toBeLessThan(all.length);

		const filtered = await searchPage.getUrls(translators);
		expect(filtered.length).toBeGreaterThan(0);
		expect(all).toEqual(expect.arrayContaining(filtered));
	});

	test("should link to search results for translator", async ({ createSearchPage, page }) => {
		const { searchPage } = await createSearchPage(defaultLocale);
		await searchPage.goto("/translators");
		await searchPage.mainContent.locator('a[href*="translator="]').first().click();
		await expect(page).toHaveURL(/\/en\/search\?translator=[^&]+$/);
		await expect(searchPage.covers.first()).toBeVisible();
	});
});
