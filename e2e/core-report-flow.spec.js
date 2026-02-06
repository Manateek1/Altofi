import { expect, test } from "@playwright/test";

test("core report flow saves and loads from reports", async ({ page }) => {
  await page.goto("/home");
  await page.locator(".sideNav").getByRole("button", { name: "RentMax AI" }).click();
  await expect(page.getByTestId("property-address-input")).toBeVisible();
  await page.getByTestId("property-address-input").fill("123 Main St, Austin, TX 78701");
  await page.getByTestId("rentmax-tab-output").click();
  await page.getByTestId("report-name-input").fill("E2E Property");
  await page.getByTestId("save-report-button").click();

  await expect(page.locator(".saveStatus")).toContainText(/saved/i);

  await page.locator(".sideNav").getByRole("button", { name: "Reports" }).click();
  const reportCard = page
    .locator(".homeCard")
    .filter({ has: page.getByRole("heading", { name: "E2E Property" }) })
    .first();
  await expect(reportCard).toBeVisible();

  await reportCard.getByRole("button", { name: "Load Report" }).click();
  await expect(page.getByTestId("report-name-input")).toHaveValue("E2E Property");
});
