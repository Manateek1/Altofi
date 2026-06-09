import { expect, test } from "@playwright/test";

test("core report flow is available for signed-out guest analysis", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  await page.goto("/rentmax");
  await expect(page).toHaveURL(/\/rentmax$/);
  await expect(page.getByText(/You can generate one analysis without an account/i)).toBeVisible();
  await expect(page.getByTestId("property-address-input")).toBeVisible();
});
