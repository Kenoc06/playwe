import { expect, test } from "@playwright/test";

const ADMIN_PAGES = [
  "/admin-panel",
  "/admin-panel/palabras",
  "/admin-panel/palabras/nueva",
  "/admin-panel/crucigramas/palabras/nueva",
  "/admin-panel/personajes",
  "/admin-panel/desafios",
  "/admin-panel/rankings",
  "/admin-panel/historial",
];

for (const path of ADMIN_PAGES) {
  test(`sin sesión, ${path} lleva al login`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveURL(/\/admin-panel\/login$/, { timeout: 15_000 });
  });
}

test("un acceso incorrecto muestra un mensaje genérico", async ({ page }) => {
  await page.goto("/admin-panel/login");
  await page.getByLabel("Correo").fill("nadie@example.com");
  await page.getByLabel("Contraseña").fill("clave-incorrecta");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByText("Correo o contraseña incorrectos.")).toBeVisible({
    timeout: 15_000,
  });
});

test("las respuestas llevan las cabeceras de seguridad", async ({ page }) => {
  const response = await page.goto("/");
  const headers = response!.headers();
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["x-powered-by"]).toBeUndefined();
});

test("el inicio no enlaza al panel", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('a[href^="/admin-panel"]')).toHaveCount(0);
});
