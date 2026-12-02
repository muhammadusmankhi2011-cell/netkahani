import { expect, test, type Page } from "@playwright/test";

// Runs against the fake Supabase (e2e/fake-supabase.mjs): the app's own code is real, the account service is not.

const addButtons = (page: Page) => page.getByRole("button", { name: /^Add .+ to My List$/ });

/** Press a form's button and wait for the server's answer (React clears the password field after each try). */
async function submit(page: Page, name: string) {
  const answered = page.waitForResponse((response) => response.request().method() === "POST");
  await page.getByRole("button", { name, exact: true }).last().click();
  await answered;
  await expect(page.locator('main form [aria-busy="true"]')).toHaveCount(0);
}

async function signIn(page: Page, email = "sam@example.com", password = "password123") {
  // While a page streams in there can briefly be a hidden second copy of the form; wait for just one.
  await expect(page.getByLabel("Email", { exact: true })).toHaveCount(1);
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await submit(page, "Sign in");
}

test("sign-in page renders and the old /signin address forwards to it", async ({ page }) => {
  await page.goto("/signin");
  await expect(page).toHaveURL(/\/sign-in$/);
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
  await expect(page.getByLabel("Email", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Forgot password?" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Create an account" })).toBeVisible();
  await page.getByRole("button", { name: "Email me a sign-in link instead" }).click();
  await expect(page.getByRole("button", { name: "Email me a link" })).toBeVisible();
});

test("validation errors show, focus moves to the problem, and typed email is kept", async ({ page }) => {
  await page.goto("/sign-in");
  const email = page.getByLabel("Email", { exact: true });
  await submit(page, "Sign in");
  await expect(page.getByText("Enter your email address.")).toBeVisible();
  await expect(email).toBeFocused();

  await email.fill("not-an-email");
  await email.blur();
  await expect(page.getByText("That does not look like an email address.")).toBeVisible();

  await email.fill("sam@example.com");
  await submit(page, "Sign in");
  await expect(page.getByText("Enter your password.")).toBeVisible();
  await expect(email).toHaveValue("sam@example.com");

  await signIn(page, "sam@example.com", "wrong-password");
  await expect(page.getByText("That email and password do not match.")).toBeVisible();
  await expect(email).toHaveValue("sam@example.com");

  const password = page.getByLabel("Password", { exact: true });
  await expect(password).toHaveAttribute("type", "password");
  await page.getByRole("button", { name: "Show password" }).click();
  await expect(password).toHaveAttribute("type", "text");
});

test("sign-up validates every field, and confirmation-on projects see the check-email page", async ({ page }) => {
  await page.goto("/sign-up");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("Tell us what to call you.")).toBeVisible();
  await expect(page.getByText("Enter your email address.")).toBeVisible();
  await expect(page.getByText("Use at least 8 characters.")).toBeVisible();

  await page.getByLabel("What should we call you?").fill("Noor");
  await page.getByLabel("Email", { exact: true }).fill("noor-confirm@example.com");
  await page.getByLabel("Password", { exact: true }).fill("password123");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/auth\/check-email/);
  await expect(page.getByText("noor-confirm@example.com")).toBeVisible();
  await page.getByRole("button", { name: "Send it again" }).click();
  await expect(page.getByRole("button", { name: /Send it again in \d+s/ })).toBeVisible();
});

test("forgot password leads to the check-email page; reset without a link explains itself", async ({ page }) => {
  await page.goto("/forgot-password");
  await page.getByLabel("Email", { exact: true }).fill("sam@example.com");
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page).toHaveURL(/\/auth\/check-email\?kind=reset/);

  await page.goto("/reset-password");
  await expect(page.getByText("This reset link has expired or was already used.")).toBeVisible();
});

test("a broken email link lands on a page that says what to do", async ({ page }) => {
  await page.goto("/auth/callback?next=//evil.com");
  await expect(page).toHaveURL(/\/auth\/error\?reason=link&next=%2Fmy-list$/);
  await expect(page.getByRole("heading", { name: "That link did not work" })).toBeVisible();
});

test("/my-list sends a signed-out visitor to sign-in with a return path", async ({ page }) => {
  await page.goto("/my-list");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fmy-list$/);
});

test("signed out, the plus goes to sign-in and the title is added on return", async ({ page }) => {
  await page.goto("/genres/action");
  const first = addButtons(page).first();
  const name = await first.getAttribute("aria-label");
  await first.focus();
  await first.click();
  await expect(page).toHaveURL(/\/sign-in\?next=.*add%3D(movie|tv)/);

  await signIn(page, "ada@example.com");
  await expect(page).toHaveURL(/\/genres\/action$/);
  await expect(page.getByRole("button", { name: name!, pressed: true }).first()).toBeAttached();
  await page.goto("/my-list");
  await expect(page.getByRole("button", { name: /^Remove .+ from My List$/ })).toHaveCount(1);
});

test("sign in, add from a title page, see it on My List, remove it, sign out", async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));

  await page.goto("/sign-in");
  await signIn(page);
  await expect(page).toHaveURL(/\/my-list$/);
  await expect(page.getByRole("heading", { name: "Your list is empty, for now." })).toBeVisible();
  await expect(page.getByRole("button", { name: "Account menu for Sam" })).toBeVisible();

  await page.goto("/genres/action");
  await page.locator('a[href^="/title/"]').first().click();
  await expect(page.locator("h1")).toBeVisible();
  const toggle = page.locator("#overview").getByRole("button", { name: /to My List$/ });
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");

  await page.goto("/my-list");
  const remove = page.getByRole("button", { name: /^Remove .+ from My List$/ });
  await expect(remove).toHaveCount(1);
  await remove.click();
  await expect(page.getByRole("heading", { name: "Your list is empty, for now." })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Your list is empty, for now." })).toBeVisible();

  await page.getByRole("button", { name: "Account menu for Sam" }).click();
  await page.getByRole("menuitem", { name: "Sign out" }).click();
  // The header's link (the footer has one too, so look in the navigation bar only).
  await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Sign in" })).toBeVisible();
  await page.goto("/my-list");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fmy-list$/);
  expect(problems).toEqual([]);
});

test("a failed save puts the button back and says so", async ({ page }) => {
  await page.goto("/sign-in?next=%2Fgenres%2Faction");
  await signIn(page);
  await expect(page).toHaveURL(/\/genres\/action$/);
  await page.route("**/api/my-list", (route) => route.fulfill({ status: 500, json: { error: "nope" } }));
  const first = addButtons(page).first();
  await first.focus();
  await first.click();
  await expect(page.getByText(/Could not save .+ Please try again\./)).toBeVisible();
  await expect(first).toHaveAttribute("aria-pressed", "false");
});

test("account pages fit a 360px phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const path of ["/sign-in", "/sign-up", "/forgot-password", "/auth/check-email?kind=magic&email=a%40b.co", "/auth/error"]) {
    await page.goto(path);
    await expect(page.locator("h1:visible").first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), path).toBe(true);
  }
});
