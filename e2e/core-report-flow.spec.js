import { expect, test } from "@playwright/test";

test("core report flow saves and loads from reports", async ({ page }) => {
  await page.goto("/home");
  await page.evaluate(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  await page.goto("/rentmax");
  const dismissTour = page.getByRole("button", { name: "Dismiss" });
  if (await dismissTour.isVisible().catch(() => false)) {
    await dismissTour.click();
  }
  await expect(page.getByTestId("property-address-input")).toBeVisible();
  await page.getByTestId("property-address-input").fill("123 Main St, Austin, TX 78701");
  await page.locator('[data-field="targetRent"]').fill("1800");
  await page.getByRole("button", { name: "Generate Analysis" }).first().click();
  await expect(page.getByText("Rental performance")).toBeVisible();
  await page.getByTestId("report-name-input").fill("E2E Property");
  await page.getByTestId("save-report-button").click();

  await page.goto("/reports");
  const reportCard = page
    .locator(".homeCard")
    .filter({ has: page.getByRole("heading", { name: "E2E Property" }) })
    .first();
  await expect(reportCard).toBeVisible();

  await reportCard.getByRole("button", { name: "Load Report" }).click();
  await expect(page).toHaveURL(/\/rentmax$/);
  await expect(page.getByTestId("report-name-input")).toHaveValue("E2E Property");
});
