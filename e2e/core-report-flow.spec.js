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
  await expect(page.getByText("E2E Property")).toBeVisible();

  await page.getByRole("button", { name: "Load Report" }).first().click();
  await expect(page.getByTestId("report-name-input")).toHaveValue("E2E Property");
});
