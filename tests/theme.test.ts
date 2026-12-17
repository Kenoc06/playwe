import { afterEach, describe, expect, it, vi } from "vitest";
import {
  THEME_STORAGE_KEY,
  applyTheme,
  getAppliedTheme,
  nextTheme,
  parseTheme,
  readStoredTheme,
  themeInitScript,
  writeStoredTheme,
} from "@/lib/theme";

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
});

describe("parseTheme y nextTheme", () => {
  it("usa oscuro por defecto ante valores desconocidos", () => {
    expect(parseTheme(undefined)).toBe("dark");
    expect(parseTheme(null)).toBe("dark");
    expect(parseTheme("rosa")).toBe("dark");
  });
  it("reconoce claro y oscuro", () => {
    expect(parseTheme("light")).toBe("light");
    expect(parseTheme("dark")).toBe("dark");
  });
  it("alterna entre temas", () => {
    expect(nextTheme("dark")).toBe("light");
    expect(nextTheme("light")).toBe("dark");
  });
});

describe("almacenamiento del tema", () => {
  it("guarda y lee la preferencia", () => {
    expect(writeStoredTheme("light")).toBe(true);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
    expect(readStoredTheme()).toBe("light");
  });
  it("no falla si el almacenamiento está bloqueado", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("bloqueado");
    });
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("bloqueado");
    });
    expect(writeStoredTheme("light")).toBe(false);
    expect(readStoredTheme()).toBe("dark");
  });
  it("applyTheme actualiza el atributo del documento", () => {
    applyTheme("light");
    expect(getAppliedTheme()).toBe("light");
    expect(document.documentElement.dataset.theme).toBe("light");
  });
});

describe("script de inicio (anti parpadeo)", () => {
  const run = () => new Function(themeInitScript)();

  it("aplica el tema claro guardado", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "light");
    run();
    expect(document.documentElement.dataset.theme).toBe("light");
  });
  it("usa oscuro si no hay nada o el valor es inválido", () => {
    run();
    expect(document.documentElement.dataset.theme).toBe("dark");
    localStorage.setItem(THEME_STORAGE_KEY, "otro");
    run();
    expect(document.documentElement.dataset.theme).toBe("dark");
  });
  it("usa oscuro si el almacenamiento falla", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("bloqueado");
    });
    run();
    expect(document.documentElement.dataset.theme).toBe("dark");
  });
});
