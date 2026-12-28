import { expect, test } from "@playwright/test";

test("el inicio muestra los tres modos de juego", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Tus desafíos de hoy" })).toBeVisible();
  const main = page.getByRole("main");
  // El nombre anclado al inicio evita confundir las tarjetas de juego con la tarjeta de racha,
  // que también menciona los modos.
  for (const name of ["Adivina la palabra", "Adivina el personaje", "Crucigrama"]) {
    await expect(main.getByRole("link", { name: new RegExp(`^${name}`) })).toBeVisible();
  }
});

test("una tarjeta lleva a la página del juego", async ({ page }) => {
  await page.goto("/");
  // La tarjeta de racha solo aparece cuando la página ya terminó de cargar en el navegador.
  // Esperarla evita hacer clic antes de tiempo.
  await expect(page.getByRole("link", { name: /Racha diaria/ })).toBeVisible();
  await page
    .getByRole("main")
    .getByRole("link", { name: /^Crucigrama/ })
    .click();
  await expect(page).toHaveURL(/\/crucigrama$/);
  // No depende de que haya un crucigrama publicado hoy: el título de la pestaña es siempre el mismo.
  await expect(page).toHaveTitle(/Crucigrama/);
});

test("el tema elegido se conserva al recargar", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Cambiar a tema claro" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});
