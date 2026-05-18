import { expect, test } from "@playwright/test";

test("home, pricing, protected app, and contact navigation stays wired correctly", async ({ page }) => {
  await page.goto("/home");
  await page.evaluate(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  await page.goto("/home");
  await expect(page.getByRole("heading", { name: /RentMax AI helps small landlords/i })).toBeVisible();

  await page.getByRole("button", { name: "Pricing" }).click();
  await expect(page).toHaveURL(/\/pricing$/);
  await expect(page.getByRole("heading", { name: /Choose a plan\./i })).toBeVisible();

  await page.getByRole("link", { name: "RentMax AI" }).last().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByText("Create an account or sign in to use RentMax AI.")).toBeVisible();
  await page.getByRole("button", { name: "Close" }).click();

  await page.getByRole("button", { name: "Contact" }).click();
  await expect(page).toHaveURL(/\/contact$/);
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Please complete all fields.")).toBeVisible();
});

test("wealthmax is hidden from the visible app", async ({ page }) => {
  await page.goto("/home");
  await page.evaluate(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  await page.goto("/home");
  await expect(page.getByRole("button", { name: "WealthMax" })).toHaveCount(0);

  await page.goto("/wealthmax/holdings");
  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByRole("heading", { name: /RentMax AI helps small landlords/i })).toBeVisible();
});

test("legal pages and point-of-collection links are accessible", async ({ page }) => {
  await page.goto("/home");
  await page.evaluate(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  await page.goto("/home");
  const termsFooterLink = page.getByRole("link", { name: "Terms and Conditions" }).last();
  await termsFooterLink.scrollIntoViewIfNeeded();
  await termsFooterLink.click();
  await expect(page).toHaveURL(/\/terms-and-conditions$/);
  await expect(page.getByRole("heading", { name: "Terms and Conditions" })).toBeVisible();

  await page.goto("/privacy");
  await expect(page).toHaveURL(/\/privacy-policy$/);
  await expect(page.getByRole("heading", { name: "Privacy Policy" })).toBeVisible();

  await page.goto("/pricing");
  await expect(page.getByRole("link", { name: "Terms and Conditions" }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Privacy Policy" }).first()).toBeVisible();

  await page.goto("/contact");
  await expect(page.getByRole("link", { name: "Privacy Policy" }).first()).toBeVisible();

  await page.goto("/home");
  await page.getByRole("button", { name: "Log in / Sign up" }).click();
  await expect(page.getByText(/By creating an account, you agree to the/i)).toBeVisible();
});

test("signed-out users cannot reach underwriting tools", async ({ page }) => {
  let estimatesCalled = false;
  await page.route("**/api/estimates**", async (route) => {
    estimatesCalled = true;
    await route.abort();
  });

  await page.goto("/rentmax");
  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByTestId("property-address-input")).toHaveCount(0);
  expect(estimatesCalled).toBe(false);
});
