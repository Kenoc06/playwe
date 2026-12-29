import { expect, test } from "@playwright/test";

const PAGES = [
  "/",
  "/palabra",
  "/palabra/aleatoria",
  "/personajes",
  "/personajes/aleatorio",
  "/crucigrama",
  "/calendario",
  "/estadisticas",
  "/admin-panel/login",
];

/** Celular pequeño, tableta y computadora. */
const WIDTHS = [320, 768, 1280];

for (const path of PAGES) {
  test(`${path} no se desborda hacia los lados`, async ({ page }) => {
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `ancho ${width}px`).toBeLessThanOrEqual(0);
    }
  });
}

test("la barra inferior solo aparece en pantallas pequeñas", async ({ page }) => {
  const bar = page.getByRole("navigation", { name: "Principal (móvil)" });
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/");
  await expect(bar).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(bar).toBeHidden();
});
