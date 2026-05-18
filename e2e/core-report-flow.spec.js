import { expect, test } from "@playwright/test";

test("core report flow is gated for signed-out users", async ({ page }) => {
  await page.goto("/home");
  await page.evaluate(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  await page.goto("/rentmax");
  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByText("Create an account or sign in to use RentMax AI.")).toBeVisible();
  await expect(page.getByTestId("property-address-input")).toHaveCount(0);
});
