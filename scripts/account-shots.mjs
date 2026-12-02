// @ts-nocheck
// Proof screenshots of the account screens at 1440 and 360 wide, headless. It makes a throwaway
// account, so point it at a server started with NETKAHANI_DATA_DIR set to a temporary folder.
//   node scripts/account-shots.mjs <outDir> <baseUrl> <prefix>
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const [out, base = "http://127.0.0.1:3210", prefix = "local"] = process.argv.slice(2);

const browser = await chromium.launch({ headless: true });
const problems = [];
for (const [w, h] of [[1440, 900], [360, 800]]) {
  const context = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await context.newPage();
  page.on("pageerror", (e) => problems.push(`${w} ${page.url()} pageerror ${String(e).slice(0, 600)}`));
  page.on("console", (m) => m.type() === "error" && problems.push(`${w} console ${m.text().slice(0, 300)}`));
  const shoot = async (name) => {
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${out}/${prefix}-${name}-${w}.jpg`, type: "jpeg", quality: 80 });
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) problems.push(`${w} sideways scroll on ${name}`);
  };
  for (const [name, path] of [["sign-in", "/sign-in"], ["sign-up", "/sign-up"], ["forgot", "/forgot-password"]]) {
    await page.goto(base + path);
    await shoot(name);
  }
  await page.goto(`${base}/sign-up`);
  await page.waitForTimeout(1500);
  const field = (label) => page.getByLabel(label, { exact: true }).filter({ visible: true });
  await field("What should we call you?").fill("Sam");
  await field("Email").fill(`sam${w}-${Date.now()}@example.com`);
  await field("Password").fill("chai-time-7");
  await page.locator("main").getByRole("button", { name: "Create account" }).click();
  await page.getByTestId("recovery-code").waitFor();
  await shoot("recovery-code");
  await page.getByRole("button", { name: "I have saved it, continue" }).click();
  await page.waitForURL(/my-list/);
  await shoot("my-list-empty");
  await page.goto(`${base}/genres/action`);
  await page.waitForTimeout(2000);
  for (const index of [0, 1, 2]) {
    const plus = page.getByRole("button", { name: /^Add .+ to My List$/, pressed: false }).first();
    await plus.focus();
    await plus.click();
    await page.waitForTimeout(500 + index);
  }
  await page.goto(`${base}/my-list`);
  await shoot("my-list");
  await page.getByRole("button", { name: /^Account menu for/ }).click();
  await shoot("account-menu");
  await context.close();
}
console.log("problems:", JSON.stringify(problems, null, 1));
await browser.close();
