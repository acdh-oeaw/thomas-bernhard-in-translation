import { expect, test } from "@/e2e/lib/test";

const pathnames = [
	"/en/languages/unknown",
	"/en/publications/999999999",
	"/en/works/unknown",
	"/en/works/unknown/1",
	"/en/works/novels/unknown",
];

for (const pathname of pathnames) {
	test(`should display not-found page for ${pathname}`, async ({ page }) => {
		const response = await page.goto(pathname);
		expect(response?.status()).toBe(404);
		await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
	});
}
