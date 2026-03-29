import { expect, test } from "@playwright/test";

test("home, pricing, reports, and contact navigation stays wired correctly", async ({ page }) => {
  await page.goto("/home");
  await page.evaluate(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  await page.goto("/home");
  await expect(page.getByRole("heading", { name: /RentMax helps small landlords/i })).toBeVisible();

  await page.getByRole("button", { name: "Pricing" }).click();
  await expect(page).toHaveURL(/\/pricing$/);
  await expect(page.getByRole("heading", { name: /Pricing that fits one rental or a growing portfolio\./i })).toBeVisible();

  await page.getByRole("button", { name: "View reports" }).first().click();
  await expect(page).toHaveURL(/\/reports$/);
  await expect(page.getByRole("heading", { name: "Every report, organized and ready." })).toBeVisible();

  await page.getByRole("button", { name: "Contact" }).click();
  await expect(page).toHaveURL(/\/contact$/);
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Please complete all fields.")).toBeVisible();
});

test("wealthmax holdings works from homepage CTA and direct deep link", async ({ page }) => {
  await page.goto("/home");
  await page.evaluate(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  await page.goto("/home");
  await page.getByRole("button", { name: "Add Holding" }).first().click();
  await expect(page).toHaveURL(/\/wealthmax\/holdings$/);
  await expect(page.getByRole("heading", { name: "Add or update a holding" })).toBeVisible();

  await page.goto("/wealthmax/holdings");
  await expect(page.getByRole("heading", { name: "Add or update a holding" })).toBeVisible();
  await page.getByLabel("Asset name").fill("QA Equity");
  await page.getByLabel("Ticker / symbol").fill("AAPL");
  await page.getByLabel("Quantity owned").fill("10");
  await page.getByLabel("Purchase price").fill("175");
  await page.locator("form").getByRole("button", { name: "Add Holding" }).click();

  await expect(page.locator(".wealthAssetName").filter({ hasText: "QA Equity" })).toBeVisible();
  await expect(page.getByText("No manual holdings yet.")).toHaveCount(0);
});
