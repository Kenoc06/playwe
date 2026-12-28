import { describe, expect, it } from "vitest";
import { getGameModeByPath } from "@/config/games";
import { NAV_ITEMS, isNavActive } from "@/config/navigation";

describe("isNavActive", () => {
  it("Inicio solo está activo en la raíz", () => {
    expect(isNavActive("/", "/")).toBe(true);
    expect(isNavActive("/calendario", "/")).toBe(false);
  });
  it("las demás rutas coinciden por prefijo de segmento", () => {
    expect(isNavActive("/palabra", "/palabra")).toBe(true);
    expect(isNavActive("/palabra/2026-12-17", "/palabra")).toBe(true);
    expect(isNavActive("/palabras", "/palabra")).toBe(false);
  });
});

describe("getGameModeByPath", () => {
  it("encuentra el modo de una ruta de juego", () => {
    expect(getGameModeByPath("/crucigrama")?.id).toBe("crossword");
    expect(getGameModeByPath("/personajes/aleatorio")?.id).toBe("character");
  });
  it("no confunde rutas que no son de juego", () => {
    expect(getGameModeByPath("/")).toBeUndefined();
    expect(getGameModeByPath("/calendario")).toBeUndefined();
  });
});

describe("NAV_ITEMS", () => {
  it("incluye los seis destinos de la especificación, sin repetir", () => {
    expect(NAV_ITEMS.map((i) => i.label)).toEqual([
      "Inicio",
      "Adivina la palabra",
      "Adivina el personaje",
      "Crucigrama",
      "Calendario",
      "Estadísticas",
    ]);
    expect(new Set(NAV_ITEMS.map((i) => i.href)).size).toBe(NAV_ITEMS.length);
  });
});
