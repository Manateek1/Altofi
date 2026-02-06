import { expect, test } from "@playwright/test";

test("billing portal requires sign-in", async ({ page }) => {
  await page.goto("/account");
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Close" }).click();
  await page.getByRole("button", { name: "Manage options" }).click();
  await expect(page.getByText("Sign in to manage billing.")).toBeVisible();
});

test("upgrade flow requires sign-in", async ({ page }) => {
  await page.goto("/premium");
  await page.getByRole("button", { name: /sign in to upgrade/i }).click();
  await expect(page.getByText("Sign in to upgrade to Pro.")).toBeVisible();
});
