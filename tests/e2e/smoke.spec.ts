import { expect, test } from "@playwright/test";

test("la página principal carga con el nombre de la app", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Playwe/);
});
