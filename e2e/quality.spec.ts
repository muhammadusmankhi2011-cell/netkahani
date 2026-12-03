import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 1440, height: 900 } });

test("a rating saved by an older version of the site is ignored", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("nk-quality", JSON.stringify({ tier: "low", until: Date.now() + 86_400_000 })));
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-quality", "high");
});
