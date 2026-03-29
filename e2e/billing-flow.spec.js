import { expect, test } from "@playwright/test";

test("account page gates billing controls behind sign-in", async ({ page }) => {
  await page.goto("/account");
  await page.evaluate(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  await page.goto("/account");
  const dismissTour = page.getByRole("button", { name: "Dismiss" });
  if (await dismissTour.isVisible().catch(() => false)) {
    await dismissTour.click();
  }
  await page.getByRole("button", { name: "User info" }).click();
  await expect(page.getByText("Sign in required")).toBeVisible();
  await page.getByRole("button", { name: "Sign in / Create account" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByText("Use your email and password to continue.")).toBeVisible();
});

test("pricing prompts the correct upgrade message for each plan", async ({ page }) => {
  await page.goto("/home");
  await page.evaluate(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  await page.goto("/pricing");
  const proCard = page.locator(".marketingPlanCard").filter({ has: page.getByRole("heading", { name: "Pro" }) }).first();
  await proCard.getByRole("button", { name: /sign in to upgrade/i }).click();
  await expect(page.getByText("Sign in to upgrade to Pro.")).toBeVisible();
  await page.getByRole("button", { name: "Close" }).click();

  const premierCard = page.locator(".marketingPlanCard").filter({ has: page.getByRole("heading", { name: "Premier" }) }).first();
  await premierCard.getByRole("button", { name: /sign in to upgrade/i }).click();
  await expect(page.getByText("Sign in to upgrade to Premier.")).toBeVisible();
});
