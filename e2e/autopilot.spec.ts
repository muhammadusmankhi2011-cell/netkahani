import { expect, test, type Page } from "@playwright/test";
import { PACE } from "../src/lib/tour/pace";

// The Autopilot tour and the Intermission hub. The real tour takes about a minute and a half; tests ask for a
// short one (data-tour-seconds on <html>). Everything else is the real code.
test.use({ viewport: { width: 1440, height: 900 } });

async function home(page: Page, tourSeconds = 5) {
  await page.goto("/");
  await expect(page.locator("canvas[data-story-canvas], .nk-still-art").first()).toBeAttached();
  const start = page.getByRole("button", { name: "Take the tour" });
  await expect(start).toBeVisible();
  await page.evaluate((s) => (document.documentElement.dataset.tourSeconds = String(s)), tourSeconds);
  return start;
}

const scrollY = (page: Page) => page.evaluate(() => Math.round(window.scrollY));
const bar = (page: Page) => page.getByRole("group", { name: "Tour controls" });
/** How far the hub's top is from the top of the screen. */
const hubOffset = (page: Page) => page.evaluate(() => Math.abs(document.getElementById("intermission")!.getBoundingClientRect().top));
/** The button is only clickable once React has taken over, so press until the tour is really on. */
async function startTour(page: Page, seconds: number) {
  const start = await home(page, seconds);
  await expect(async () => {
    await start.click();
    await expect(bar(page)).toBeVisible({ timeout: 2_000 });
  }).toPass();
}
const firstChoice = (page: Page) => page.locator("#intermission [data-first-choice]");

test("the tour drives to the Intermission, stops there and puts focus on the first choice", async ({ page }) => {
  await startTour(page, 6);
  await expect(bar(page)).toBeHidden({ timeout: 60_000 });
  await expect.poll(() => hubOffset(page)).toBeLessThan(4);
  await expect(firstChoice(page)).toBeFocused();
  await expect(page.getByText("The tour has finished. Choose what to watch.")).toBeAttached();
  const rest = await scrollY(page);
  await page.waitForTimeout(800);
  expect(await scrollY(page)).toBe(rest);
});

test("the tour moves at an even speed through every chapter, whatever its height, and ends at the Intermission", async ({ page }) => {
  // A shorter tour (pauses shrink with it), so the speeds are higher but must still be even.
  const seconds = 30;
  const start = await home(page, seconds);
  // Note the clock, and where the page is, each time the tour says it has moved on to another part.
  await page.evaluate(() => {
    const seen: { id: string; at: number; y: number }[] = [];
    (window as unknown as { parts: typeof seen }).parts = seen;
    new MutationObserver(() => seen.push({ id: document.documentElement.dataset.tourAt ?? "", at: performance.now(), y: window.scrollY })).observe(document.documentElement, { attributeFilter: ["data-tour-at"] });
  });
  await expect(async () => {
    await start.click();
    await expect(bar(page)).toBeVisible({ timeout: 2_000 });
  }).toPass();
  await expect(bar(page)).toBeHidden({ timeout: 90_000 });
  await expect.poll(() => hubOffset(page)).toBeLessThan(4);
  await expect(firstChoice(page)).toBeFocused();

  const parts = await page.evaluate(() => (window as unknown as { parts: { id: string; at: number; y: number }[] }).parts);
  expect(parts.at(-1)?.id).toBe("intermission");
  const chapters = ["action", "drama", "classics", "adventure", "family", "after-dark"];
  const measured = parts
    .slice(0, -1)
    .map((part, i) => ({ id: part.id, seconds: (parts[i + 1].at - part.at) / 1000, pixels: parts[i + 1].y - part.y }))
    .filter((part) => chapters.includes(part.id) && part.pixels > 200)
    .map((part) => ({ ...part, speed: part.pixels / part.seconds }));
  console.log(measured.map((m) => `${m.id}: ${Math.round(m.speed)} px/s over ${Math.round(m.pixels)} px`).join("; "));
  expect(measured.length).toBeGreaterThanOrEqual(3); // a chapter whose films did not load is not on the page
  expect(PACE.filter((p) => chapters.includes(p.id)).every((p) => !p.pause)).toBe(true);
  const mean = measured.reduce((sum, part) => sum + part.speed, 0) / measured.length;
  // The unit test holds the arithmetic to 25%; a real browser in dev mode gets a little slack for slow frames.
  for (const part of measured) expect.soft(Math.abs(part.speed - mean) / mean, `${part.id}: ${Math.round(part.speed)} px/s`).toBeLessThan(0.35);
});

for (const [name, interfere] of [
  ["the mouse wheel", (page: Page) => page.mouse.wheel(0, 200)],
  ["a key press", (page: Page) => page.keyboard.press("ArrowUp")],
  ["a click", (page: Page) => page.mouse.click(700, 300)],
] as const) {
  test(`${name} takes the controls back`, async ({ page }) => {
    await startTour(page, 30);
    await expect.poll(() => scrollY(page)).toBeGreaterThan(100);
    await interfere(page);
    await expect(bar(page)).toBeHidden();
    await page.waitForTimeout(500);
    const here = await scrollY(page);
    await page.waitForTimeout(700);
    expect(Math.abs((await scrollY(page)) - here)).toBeLessThan(3);
  });
}

test("pause holds the page, resume moves on, 2x is a toggle and Stop ends the tour", async ({ page }) => {
  await startTour(page, 30);
  const pause = bar(page).getByRole("button", { name: "Pause" });
  await expect(pause).toBeFocused();
  await expect.poll(() => scrollY(page)).toBeGreaterThan(50);
  await page.keyboard.press("Enter");
  await expect(bar(page).getByRole("button", { name: "Resume" })).toBeVisible();
  await page.waitForTimeout(300);
  const held = await scrollY(page);
  await page.waitForTimeout(900);
  expect(await scrollY(page)).toBe(held);
  await bar(page).getByRole("button", { name: "Resume" }).click();
  await expect.poll(() => scrollY(page)).toBeGreaterThan(held + 50);
  const speed = bar(page).getByRole("button", { name: "Double speed" });
  await speed.click();
  await expect(speed).toHaveAttribute("aria-pressed", "true");
  await bar(page).getByRole("button", { name: "Stop" }).click();
  await expect(bar(page)).toBeHidden();
});

test("Escape stops the tour even from its own controls", async ({ page }) => {
  await startTour(page, 30);
  await expect(bar(page).getByRole("button", { name: "Pause" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(bar(page)).toBeHidden();
});

test("Skip to the end jumps straight to the Intermission", async ({ page }) => {
  await home(page);
  await expect(async () => {
    await page.getByRole("button", { name: "Skip to the end" }).click();
    await expect.poll(() => hubOffset(page), { timeout: 3_000 }).toBeLessThan(4);
  }).toPass();
  await expect(firstChoice(page)).toBeFocused();
  await expect(bar(page)).toBeHidden();
});

test("with reduced motion there is no tour, only an instant jump", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Take the tour" })).toBeHidden();
  const skip = page.getByRole("button", { name: "Skip to the end" });
  await expect(async () => {
    await skip.click();
    expect(await hubOffset(page)).toBeLessThan(4);
  }).toPass();
  await expect(firstChoice(page)).toBeFocused();
});

for (const [label, address] of [
  ["Trailers", /\/trailers$/],
  ["Genres", /\/genres$/],
  ["New & Popular", /\/new-and-popular$/],
  ["Search", /\/search$/],
  ["Sign in", /\/sign-in\?next=%2Fmy-list$/],
] as const) {
  test(`the Intermission's ${label} choice goes to its page`, async ({ page }) => {
    await page.goto("/");
    await page.locator("#intermission").getByRole("link", { name: new RegExp(`^${label}`) }).click();
    await expect(page).toHaveURL(address);
  });
}

test("Surprise me opens a trailer in the player, and Watch the tour again goes back up", async ({ page }) => {
  // A stand-in answer, so the test needs no TMDB key and never depends on what is trending.
  await page.route("**/api/trailer?*", (route) =>
    route.fulfill({ json: { trailer: { id: "t", key: "dQw4w9WgXcQ", name: "Trailer", site: "YouTube", type: "Trailer", official: true, publishedAt: "2026-01-01" } } }),
  );
  await page.route("**/*youtube*/**", (route) => route.fulfill({ body: "" }));
  await page.goto("/");
  const surprise = page.locator("#intermission").getByRole("button", { name: /surprise me/i });
  await expect(async () => {
    await surprise.click();
    await expect(page.getByRole("dialog")).toBeVisible({ timeout: 3_000 });
  }).toPass();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(surprise).toBeFocused();
  await page.locator("#intermission").getByRole("button", { name: "Watch the tour again" }).click();
  await expect.poll(() => scrollY(page)).toBe(0);
});

test("the keyboard reaches every choice in order and can leave the hub", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#intermission").getByRole("link", { name: /^Sign in/ })).toBeAttached();
  await firstChoice(page).focus();
  const names = [/^Genres/, /^New & Popular/, /^Search/, /^Sign in/];
  for (const name of names) {
    await page.keyboard.press("Tab");
    await expect(page.locator("#intermission").getByRole("link", { name })).toBeFocused();
  }
  await page.keyboard.press("Tab");
  await expect(page.locator("#intermission").getByRole("button", { name: /surprise me/i })).toBeFocused();
  await page.keyboard.press("Tab");
  expect(await page.evaluate(() => document.getElementById("intermission")!.contains(document.activeElement))).toBe(false);
});

test("phones get the stacked hub and a tour that also arrives", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await startTour(page, 5);
  await expect(bar(page)).toBeHidden({ timeout: 60_000 });
  await expect.poll(() => hubOffset(page)).toBeLessThan(4);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(await page.evaluate(() => performance.getEntriesByType("resource").some((e) => e.name.includes("/frames/")))).toBe(false);
});
