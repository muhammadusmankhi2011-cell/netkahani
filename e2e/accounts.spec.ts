import { expect, test, type Page } from "@playwright/test";

// Real accounts in a real (temporary) database: nothing here is faked except one forced save failure.

const PASSWORD = "chai-time-7";
const removeButtons = (page: Page) => page.getByRole("button", { name: /^Remove .+ from My List$/ });
const emptyList = (page: Page) => page.getByRole("heading", { name: "Your list is empty, for now." });
const menu = (page: Page, name: string) => page.getByRole("button", { name: `Account menu for ${name}` });
const headerSignIn = (page: Page) => page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Sign in" });
const codeText = async (page: Page) => (await page.getByTestId("recovery-code").innerText()).trim();

// Next keeps hidden copies around (a page still streaming in, or the page you just left), so look only at what is visible.
const field = (page: Page, label: string) => page.getByLabel(label, { exact: true }).filter({ visible: true });

/** Open a page and wait until its scripts are running (the header knows who you are). */
async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(headerSignIn(page).or(page.getByRole("button", { name: /^Account menu for/ })).first()).toBeVisible();
}

/**
 * Open the first title on the home page. The home page has sample titles built in, so this works with or
 * without a TMDB key. Returns its My List button and the button's name.
 */
async function openATitle(page: Page) {
  await page.goto("/");
  const href = await page.locator('a[href^="/title/"]').first().getAttribute("href");
  await open(page, href!);
  const button = page.locator("#overview").getByRole("button", { name: /to My List$/ }).filter({ visible: true });
  return { href: href!, button, name: (await button.getAttribute("aria-label"))! };
}

/** Press a form's button and wait for the server's answer (React clears the password field after each try). */
async function submit(page: Page, button: string) {
  const answered = page.waitForResponse((response) => response.request().method() === "POST");
  await page.locator("main").getByRole("button", { name: button, exact: true }).click();
  await answered;
  await expect(page.locator('main form [aria-busy="true"]')).toHaveCount(0);
}

async function fillSignIn(page: Page, email: string, password: string) {
  await expect(field(page, "Email")).toHaveCount(1);
  await field(page, "Email").fill(email);
  await field(page, "Password").fill(password);
  await submit(page, "Sign in");
}

async function fillSignUp(page: Page, name: string, email: string, password = PASSWORD) {
  await expect(field(page, "Email")).toHaveCount(1);
  await field(page, "What should we call you?").fill(name);
  await field(page, "Email").fill(email);
  await field(page, "Password").fill(password);
  await submit(page, "Create account");
}

/** Creates an account, saves nothing, continues to My List. Returns the recovery code. */
async function signUp(page: Page, name: string, email: string): Promise<string> {
  await open(page, "/sign-up");
  await fillSignUp(page, name, email);
  const code = await codeText(page);
  await page.getByRole("button", { name: "I have saved it, continue" }).click();
  await expect(page).toHaveURL(/\/my-list$/);
  return code;
}

async function signOut(page: Page, name: string, item = "Sign out") {
  await menu(page, name).click();
  await page.getByRole("menuitem", { name: item, exact: true }).click();
  await expect(headerSignIn(page)).toBeVisible();
}

test("account pages render; old addresses forward", async ({ page }) => {
  await page.goto("/signin");
  await expect(page).toHaveURL(/\/sign-in$/);
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Create an account" })).toBeVisible();
  await page.goto("/reset-password");
  await expect(page).toHaveURL(/\/forgot-password$/);
  await expect(field(page, "Recovery code")).toBeVisible();
  await expect(page.locator("main")).not.toContainText(/supabase|not set up|coming soon/i);
});

test("validation errors show, focus moves to the problem, and typed email is kept", async ({ page }) => {
  await open(page, "/sign-in");
  const email = field(page, "Email");
  await submit(page, "Sign in");
  await expect(page.getByText("Enter your email address.")).toBeVisible();
  await expect(email).toBeFocused();
  await email.fill("someone@example.com");
  await submit(page, "Sign in");
  await expect(page.getByText("Enter your password.")).toBeVisible();
  await expect(email).toHaveValue("someone@example.com");

  await open(page, "/sign-up");
  await fillSignUp(page, "Noor", "noor@example.com", "abcdefgh");
  await expect(page.getByText("Add at least one number.")).toBeVisible();
  const password = field(page, "Password");
  await page.getByRole("button", { name: "Show password" }).click();
  await expect(password).toHaveAttribute("type", "text");
});

test("sign up shows a recovery code once, with copy and download, and sets a safe cookie", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await open(page, "/sign-up");
  await fillSignUp(page, "Sam", "Sam@Example.com");

  await expect(page.getByRole("heading", { name: "Save your recovery code" })).toBeFocused();
  const code = await codeText(page);
  expect(code).toMatch(/^[2-9A-HJ-NP-Z]{4}(-[2-9A-HJ-NP-Z]{4}){3}$/);
  expect(page.url()).not.toContain(code);
  // Signed in already, and still on this page until the person says they have the code.
  await expect(menu(page, "Sam")).toBeVisible();
  await page.waitForTimeout(1500);
  await expect(page).toHaveURL(/\/sign-up$/);
  await page.getByRole("button", { name: "Copy" }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(code);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download" }).click();
  expect((await download).suggestedFilename()).toBe("netkahani-recovery-code.txt");

  const cookie = (await context.cookies()).find((entry) => entry.name === "netkahani_session")!;
  expect(cookie).toMatchObject({ httpOnly: true, sameSite: "Lax", path: "/", secure: false });
  const days = (cookie.expires - Date.now() / 1000) / 86_400;
  expect(days).toBeGreaterThan(29);
  expect(days).toBeLessThan(31);
  expect(await page.evaluate(() => document.cookie)).not.toContain("netkahani_session");

  await page.getByRole("button", { name: "I have saved it, continue" }).click();
  await expect(page).toHaveURL(/\/my-list$/);
  await expect(emptyList(page)).toBeVisible();
});

test("sign out, then wrong password, unknown email and duplicate sign-up are refused, then in", async ({ page, context }) => {
  await signUp(page, "Ravi", "ravi@example.com");
  const token = (await context.cookies()).find((entry) => entry.name === "netkahani_session")!.value;
  await signOut(page, "Ravi");
  expect((await context.cookies()).some((entry) => entry.name === "netkahani_session")).toBe(false);
  // The old token is dead on the server too, not just forgotten by the browser.
  const replay = await page.request.get("/api/my-list", { headers: { cookie: `netkahani_session=${token}` } });
  expect(replay.status()).toBe(401);
  await page.goto("/my-list");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fmy-list$/);

  const refusal = page.getByText("That email and password do not match.");
  await fillSignIn(page, "ravi@example.com", "wrong-pass-1");
  await expect(refusal).toBeVisible();
  await expect(field(page, "Email")).toHaveValue("ravi@example.com");
  await open(page, "/sign-in?next=%2Fmy-list");
  await fillSignIn(page, "nobody@example.com", PASSWORD);
  await expect(refusal).toBeVisible();

  await open(page, "/sign-up");
  await fillSignUp(page, "Other", "RAVI@example.com");
  await expect(page.getByText(/There is already an account for that email/)).toBeVisible();

  await open(page, "/sign-in?next=%2Fmy-list");
  await fillSignIn(page, "ravi@example.com", PASSWORD);
  await expect(page).toHaveURL(/\/my-list$/);
  await expect(menu(page, "Ravi")).toBeVisible();
});

test("add and remove titles; a second person never sees them", async ({ page, browser }) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  await signUp(page, "Meera", "meera@example.com");

  const { button: toggle } = await openATitle(page);
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await page.goto("/my-list");
  await expect(removeButtons(page)).toHaveCount(1);
  const mine = (await (await page.request.get("/api/my-list")).json()).items;
  expect(mine).toHaveLength(1);

  const other = await browser.newContext();
  const stranger = await other.newPage();
  await signUp(stranger, "Kabir", "kabir@example.com");
  await expect(emptyList(stranger)).toBeVisible();
  expect((await (await stranger.request.get("/api/my-list")).json()).items).toEqual([]);
  // Trying to delete Meera's title only ever touches Kabir's own (empty) list.
  const attempt = await stranger.request.delete("/api/my-list", {
    headers: { origin: new URL(stranger.url()).origin },
    data: { tmdbId: mine[0].tmdbId, mediaType: mine[0].mediaType, userId: "meera" },
  });
  expect(await attempt.json()).toEqual({ deleted: false });
  await other.close();

  await page.reload();
  await expect(removeButtons(page)).toHaveCount(1);
  await removeButtons(page).click();
  await expect(emptyList(page)).toBeVisible();
  await page.reload();
  await expect(emptyList(page)).toBeVisible();
  expect(problems).toEqual([]);
});

test("signed out: private routes refuse, and other websites cannot post changes", async ({ page, baseURL }) => {
  await page.goto("/my-list");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fmy-list$/);
  const item = { tmdbId: 27205, mediaType: "movie" };
  expect((await page.request.get("/api/my-list")).status()).toBe(401);
  expect((await page.request.post("/api/my-list", { data: item, headers: { origin: baseURL! } })).status()).toBe(401);

  await signUp(page, "Zoya", "zoya@example.com");
  expect((await page.request.post("/api/my-list", { data: item, headers: { origin: "http://evil.example" } })).status()).toBe(403);
  expect((await page.request.delete("/api/my-list", { data: item })).status()).toBe(403);
  expect((await page.request.post("/api/my-list", { data: { tmdbId: -1, mediaType: "movie" }, headers: { origin: baseURL! } })).status()).toBe(400);
  expect((await (await page.request.get("/api/my-list")).json()).items).toEqual([]);
});

test("a cookie the server does not know goes to sign-in and stays there", async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: "netkahani_session", value: "made-up", url: baseURL! }]);
  await page.goto("/my-list");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fmy-list$/);
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
  await page.waitForTimeout(2000);
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fmy-list$/);
});

test("signed out, the plus leads through sign-up and the title is added on return", async ({ page }) => {
  const { href, button, name } = await openATitle(page);
  await button.click();
  await expect(page).toHaveURL(/\/sign-in\?next=.*add%3D(movie|tv)/);
  await page.getByRole("link", { name: "Create an account" }).click();
  await expect(page).toHaveURL(/\/sign-up\?next=/);
  await fillSignUp(page, "Ada", "ada@example.com");
  await page.getByRole("button", { name: "I have saved it, continue" }).click();
  await expect(page).toHaveURL(href);
  await expect(page.getByRole("button", { name, pressed: true }).first()).toBeAttached();
  await page.goto("/my-list");
  await expect(removeButtons(page)).toHaveCount(1);
});

test("forgot password: the recovery code sets a new password once and a new code is issued", async ({ page }) => {
  const code = await signUp(page, "Isha", "isha@example.com");
  await signOut(page, "Isha");

  const reset = async (value: string, password: string) => {
    await open(page, "/forgot-password");
    await field(page, "Email").fill("isha@example.com");
    await field(page, "Recovery code").fill(value);
    await field(page, "New password").fill(password);
    await submit(page, "Set new password");
  };
  const refusal = page.getByText("That email and recovery code do not match.");

  await reset("AAAA-AAAA-AAAA-AAAA", "new-pass-9");
  await expect(refusal).toBeVisible();
  await reset(code.toLowerCase(), "new-pass-9");
  const nextCode = await codeText(page);
  expect(nextCode).not.toBe(code);
  await expect(menu(page, "Isha")).toBeVisible();
  await signOut(page, "Isha");

  await open(page, "/sign-in");
  await fillSignIn(page, "isha@example.com", PASSWORD);
  await expect(page.getByText("That email and password do not match.")).toBeVisible();
  await fillSignIn(page, "isha@example.com", "new-pass-9");
  await expect(page).toHaveURL(/\/my-list$/);
  await signOut(page, "Isha");
  await reset(code, "again-pass-1");
  await expect(refusal).toBeVisible();
});

test("sign out everywhere ends the session in the other browser too", async ({ page, browser }) => {
  await signUp(page, "Farah", "farah@example.com");
  const other = await browser.newContext();
  const second = await other.newPage();
  await open(second, "/sign-in");
  await fillSignIn(second, "farah@example.com", PASSWORD);
  await expect(second).toHaveURL(/\/my-list$/);

  await signOut(page, "Farah", "Sign out everywhere");
  await second.goto("/my-list");
  await expect(second).toHaveURL(/\/sign-in\?next=%2Fmy-list$/);
  await expect(headerSignIn(second)).toBeVisible();
  await other.close();
});

test("a failed save puts the button back and says so", async ({ page }) => {
  await signUp(page, "Dev", "dev@example.com");
  const { button: first } = await openATitle(page);
  await page.route("**/api/my-list", (route) => route.fulfill({ status: 500, json: { error: "nope" } }));
  await first.click();
  await expect(page.getByText(/Could not save .+ Please try again\./)).toBeVisible();
  await expect(first).toHaveAttribute("aria-pressed", "false");
});

test("account pages fit a 360px phone, including the recovery code", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  for (const path of ["/sign-in", "/sign-up", "/forgot-password"]) {
    await page.goto(path);
    await expect(page.locator("h1:visible").first()).toBeVisible();
    expect(await fits(), path).toBe(true);
  }
  await page.goto("/sign-up");
  await page.waitForTimeout(1000);
  await fillSignUp(page, "Tiny", "tiny@example.com");
  await expect(page.getByTestId("recovery-code")).toBeVisible();
  expect(await fits(), "recovery code").toBe(true);
});

// Last on purpose: it fills up the limit for one made-up email.
test("too many wrong passwords are slowed down, without locking out other people", async ({ page }) => {
  await open(page, "/sign-in");
  for (let attempt = 0; attempt < 5; attempt += 1) {
    await fillSignIn(page, "guess@example.com", `wrong-pass-${attempt}`);
    await expect(page.getByText("That email and password do not match.")).toBeVisible();
  }
  await fillSignIn(page, "guess@example.com", "wrong-pass-9");
  await expect(page.getByText(/Too many tries\. Wait \d+ minutes?, then try again\./)).toBeVisible();
  await fillSignIn(page, "ravi@example.com", PASSWORD);
  await expect(page).toHaveURL(/\/my-list$/);
});
