import { expect, test } from "@playwright/test";

/** Fecha del desafío de hoy en Panamá (AAAA-MM-DD). */
function todayInPanama(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Panama",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

test("las estadísticas sin partidas muestran el estado vacío", async ({ page }) => {
  await page.goto("/estadisticas");
  await expect(page.getByRole("heading", { name: "Estadísticas" })).toBeVisible();
  await expect(
    page.getByText("Aún no has terminado ningún desafío en este navegador."),
  ).toBeVisible();
  await expect(page.getByText("Hoy: 0 de 3 completados")).toBeVisible();
});

test("las estadísticas leen las partidas guardadas en el navegador", async ({ page }) => {
  const now = Date.now();
  await page.addInitScript(({ key, value }) => window.localStorage.setItem(key, value), {
    key: `playwe:v1:word:${todayInPanama()}`,
    value: JSON.stringify({
      v: 1,
      guesses: [{ word: "AB", statuses: ["correct", "correct"] }],
      status: "won",
      startedAt: now - 60_000,
      finishedAt: now,
    }),
  });
  await page.goto("/estadisticas");
  await expect(page.getByText("Hoy: 1 de 3 completados")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Historial reciente" })).toBeVisible();
});

test("el almacenamiento local queda marcado con su versión", async ({ page }) => {
  await page.goto("/estadisticas");
  await expect(page.getByRole("heading", { name: "Estadísticas" })).toBeVisible();
  const version = await page.evaluate(() => window.localStorage.getItem("playwe:storage-version"));
  expect(version).toBe("1");
});

test("el inicio muestra la racha y lleva a las estadísticas", async ({ page }) => {
  await page.goto("/");
  const card = page.getByRole("link", { name: /Racha diaria/ });
  await expect(card).toBeVisible();
  await card.click();
  await expect(page).toHaveURL(/\/estadisticas$/);
});

test("el calendario carga y muestra el mes", async ({ page }) => {
  await page.goto("/calendario");
  await expect(page.getByRole("heading", { name: "Calendario", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Mes anterior" })).toBeVisible();
});
