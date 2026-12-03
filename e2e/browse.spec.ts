import { expect, test } from "@playwright/test";

test("home loads title rows without client-side errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  await page.goto("/");
  await expect(page.locator("main")).toBeVisible();
  await expect(page.locator('a[href^="/title/"]').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test("navigation, genre browsing, search, and title pages work", async ({ page }) => {
  test.skip(!process.env.TMDB_API_KEY, "Requires a configured TMDB key: genre and search results come from TMDB.");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");

  // The end credits link to Trailers too, so say which one.
  await page.getByLabel("Main").getByRole("link", { name: "Trailers", exact: true }).click();
  await expect(page).toHaveURL(/\/trailers$/);
  await expect(page.getByRole("heading", { name: /trailers/i }).first()).toBeVisible();

  await page.goto("/genres/action");
  await expect(page.getByRole("heading", { name: "Action" })).toBeVisible();

  await page.goto("/search");
  // Text typed before the page has finished loading its scripts is cleared, so try until it takes.
  await expect(async () => {
    await page.getByRole("searchbox", { name: "Search films and series" }).fill("Chai");
    await expect(page).toHaveURL(/\/search\?q=Chai/, { timeout: 3_000 });
  }).toPass();
  await expect(page.getByRole("heading", { name: /results for “Chai”/i })).toBeVisible();

  const titleHref = await page.locator('a[href^="/title/"]').first().getAttribute("href");
  expect(titleHref).toBeTruthy();
  await page.goto(titleHref!);
  // While a page streams in, a hidden second copy of the heading can exist for a moment.
  await expect(page.locator("h1").filter({ visible: true })).toBeVisible();
});

test("the trailer player fills the screen, closes on Escape, and returns focus", async ({ page }) => {
  test.skip(!process.env.TMDB_API_KEY, "Requires a configured TMDB key and a title with an official trailer.");

  await page.goto("/title/27205?type=movie");
  // The main button; every card under "More like it" has its own too.
  const opener = page.locator("#overview").getByRole("button", { name: /play trailer/i });
  await expect(opener).toBeVisible();
  await opener.click();

  const player = page.getByRole("dialog");
  await expect(player).toBeVisible();
  await expect(player).toHaveCSS("position", "fixed");
  await page.keyboard.press("Escape");
  await expect(player).toBeHidden();
  await expect(opener).toBeFocused();
});

test("mobile has no horizontal scroll and reduced motion keeps the hero still", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator(".nk-petal-fall").first()).toBeHidden();
});

test("internal navigation links resolve", async ({ page, request }) => {
  test.slow(); // many pages, each compiled on first request by the dev server
  await page.goto("/");
  const hrefs = await page.locator('a[href^="/"]').evaluateAll((links) => Array.from(new Set(
    links
      .map((link) => link.getAttribute("href"))
      .filter((href): href is string => Boolean(href && !href.startsWith("//") && !href.startsWith("/#"))),
  )));

  for (const href of hrefs) {
    const response = await request.get(href);
    expect(response.status(), `${href} should not be a dead link`).toBeLessThan(400);
  }
});

test("home uses TMDB images when a live key is configured", async ({ page }) => {
  test.skip(!process.env.TMDB_API_KEY, "Requires a configured TMDB key.");
  await page.goto("/");
  await expect(page.locator('img[src*="image.tmdb.org"]').first()).toBeVisible();
});
