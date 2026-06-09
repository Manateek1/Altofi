import { expect, test } from "@playwright/test";

test("home, pricing, app, and contact navigation stays wired correctly", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  await page.goto("/home");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { name: /RentMax AI helps small landlords/i })).toBeVisible();

  await page.getByRole("button", { name: "Pricing" }).click();
  await expect(page).toHaveURL(/\/pricing$/);
  await expect(page.getByRole("heading", { name: /Choose a plan\./i })).toBeVisible();

  await page.getByRole("link", { name: "RentMax AI" }).last().click();
  await expect(page).toHaveURL(/\/rentmax$/);
  await expect(page.getByRole("heading", { name: /Check the rental in a guided flow/i })).toBeVisible();
  await expect(page.getByText(/You can generate one analysis without an account/i)).toBeVisible();

  await page.getByRole("button", { name: "Contact" }).click();
  await expect(page).toHaveURL(/\/contact$/);
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Please complete all fields.")).toBeVisible();
});

test("wealthmax is hidden from the visible app", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  await page.goto("/");
  await expect(page.getByRole("button", { name: "WealthMax" })).toHaveCount(0);

  await page.goto("/wealthmax/holdings");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { name: /RentMax AI helps small landlords/i })).toBeVisible();
});

test("legal pages and point-of-collection links are accessible", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  await page.goto("/");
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

  await page.goto("/");
  await page.getByRole("button", { name: "Log in / Sign up" }).click();
  await expect(page.getByText(/By continuing, you agree to the/i)).toBeVisible();
  await expect(page.getByRole("link", { name: "Terms and Conditions" }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Privacy Policy" }).first()).toBeVisible();
});

test("signed-out users can reach guest underwriting without automatic estimate calls", async ({ page }) => {
  let estimatesCalled = false;
  await page.route("**/api/estimates**", async (route) => {
    estimatesCalled = true;
    await route.abort();
  });

  await page.goto("/rentmax");
  await expect(page).toHaveURL(/\/rentmax$/);
  await expect(page.getByText(/You can generate one analysis without an account/i)).toBeVisible();
  await expect(page.getByTestId("property-address-input")).toBeVisible();
  expect(estimatesCalled).toBe(false);
});
