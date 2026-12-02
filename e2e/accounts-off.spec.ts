import { expect, test } from "@playwright/test";

// No Supabase keys: every account page explains what to do, and the rest of the site works as before.
for (const path of ["/sign-in", "/sign-up", "/forgot-password", "/reset-password", "/my-list"]) {
  test(`${path} says accounts are not set up`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: "Accounts are not set up yet" })).toBeVisible();
    await expect(page.getByText("Set up Supabase in 10 minutes")).toBeVisible();
    // One page, not two stacked: exactly one main heading.
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  });
}

test("without keys there are no My List buttons, and nothing says coming soon about accounts", async ({ page }) => {
  await page.goto("/genres/action");
  await expect(page.locator('a[href^="/title/"]').first()).toBeVisible();
  await expect(page.getByRole("button", { name: /to My List$/ })).toHaveCount(0);
  // "Coming soon" still labels upcoming films; it must not label accounts any more.
  await expect(page.getByRole("link", { name: /(sign in|my list).*coming soon/i })).toHaveCount(0);
});
