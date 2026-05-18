import { expect, test } from "@playwright/test";

test("home, pricing, reports, and contact navigation stays wired correctly", async ({ page }) => {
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

  await page.getByRole("link", { name: "Reports" }).click();
  await expect(page).toHaveURL(/\/reports$/);
  await expect(page.getByRole("heading", { name: "Every report, organized and ready." })).toBeVisible();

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

test("legal pages, discreet notice, and point-of-collection links are accessible", async ({ page }) => {
  await page.goto("/home");
  await page.evaluate(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  await page.goto("/home");
  await expect(page.getByText(/essential storage and privacy-focused analytics/i)).toBeVisible();
  await page.getByRole("button", { name: "Got it" }).click();
  await expect(page.getByText(/essential storage and privacy-focused analytics/i)).toHaveCount(0);

  const legalFooterLink = page.getByRole("link", { name: "Legal" }).last();
  await legalFooterLink.scrollIntoViewIfNeeded();
  await legalFooterLink.click();
  await expect(page).toHaveURL(/\/legal$/);
  await expect(page.getByRole("heading", { name: "RentMax AI legal information." })).toBeVisible();

  await page.goto("/privacy");
  await expect(page.getByRole("heading", { name: "Privacy Policy" })).toBeVisible();
  await expect(page.locator("body")).not.toContainText(/Canada|Canadian|PIPEDA/i);

  await page.goto("/pricing");
  await expect(page.getByRole("link", { name: "Terms" }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Refund Policy" }).first()).toBeVisible();

  await page.goto("/contact");
  await expect(page.getByRole("link", { name: "Privacy Policy" }).first()).toBeVisible();

  await page.goto("/home");
  await page.getByRole("button", { name: "Log in / Sign up" }).click();
  await expect(page.getByText(/By creating an account, you agree to the/i)).toBeVisible();
});

test("autofill rejects non-US addresses before calling estimates", async ({ page }) => {
  let estimatesCalled = false;
  await page.route("**/api/estimates**", async (route) => {
    estimatesCalled = true;
    await route.abort();
  });

  await page.goto("/rentmax");
  await page.evaluate(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });
  await page.goto("/rentmax");
  await page.getByTestId("property-address-input").fill("123 King St W, Toronto, ON M5V 1J2, Canada");
  await page.getByRole("button", { name: /^Autofill$/ }).click();

  await expect(page.getByText("RentMax AI autofill currently supports U.S. addresses only.").first()).toBeVisible();
  expect(estimatesCalled).toBe(false);
});
