import { expect, test } from "@/e2e/lib/test";

test.describe("search page", () => {
	test("should encode search query once", async ({ page }) => {
		await page.goto("/en/search", { waitUntil: "networkidle" });
		await page.getByRole("searchbox").fill("alte meister");
		await expect(page).toHaveURL("/en/search?q=alte%20meister");
	});

	test("should support percent sign in search query", async ({ page }) => {
		const response = await page.goto("/en/search?q=100%25");
		expect(response?.status()).toBe(200);
		await expect(page.getByRole("searchbox")).toHaveValue("100%");
	});

	test("should support previously shared links with double encoding", async ({ page }) => {
		await page.goto("/en/search?q=alte%2520meister");
		await expect(page.getByRole("searchbox")).toHaveValue("alte meister");
	});
});

test.describe("works page", () => {
	test("should display first page of results when selecting a work", async ({ page }) => {
		await page.goto("/en/works/novellas", { waitUntil: "networkidle" });
		await page.getByRole("main").locator("label:has(input[type=radio])").last().click();
		await expect(page).toHaveURL(/\/en\/works\/novellas\/\d+$/);
		await page.waitForLoadState("networkidle");
		await expect(page).toHaveURL(/\/en\/works\/novellas\/\d+$/);
		await expect(page.getByRole("main").getByRole("listitem").first()).toBeVisible();
	});
});
