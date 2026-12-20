import { describe, expect, it } from "vitest";
import {
  buildMonthGrid,
  formatMonthLabel,
  monthOf,
  shiftMonth,
} from "../src/modules/calendar/month";

describe("monthOf", () => {
  it("toma el mes de una fecha", () => {
    expect(monthOf("2026-12-19")).toBe("2026-12");
  });
});

describe("shiftMonth", () => {
  it("avanza y retrocede cruzando años", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
    expect(shiftMonth("2026-12", 0)).toBe("2026-12");
  });

  it("rechaza meses inválidos", () => {
    expect(() => shiftMonth("2026-13", 1)).toThrow();
    expect(() => shiftMonth("abc", 1)).toThrow();
  });
});

describe("buildMonthGrid", () => {
  it("diciembre de 2026 empieza en martes: una casilla de relleno al inicio", () => {
    const grid = buildMonthGrid("2026-12");
    expect(grid).toHaveLength(35);
    expect(grid[0]).toBeNull();
    expect(grid[1]).toBe("2026-12-01");
    expect(grid[31]).toBe("2026-12-31");
    expect(grid.slice(32)).toEqual([null, null, null]);
  });

  it("febrero de 2027 empieza en lunes y no necesita relleno", () => {
    const grid = buildMonthGrid("2027-02");
    expect(grid).toHaveLength(28);
    expect(grid[0]).toBe("2027-02-01");
    expect(grid[27]).toBe("2027-02-28");
  });

  it("siempre devuelve semanas completas con todos los días del mes", () => {
    for (const month of ["2026-01", "2026-02", "2026-06", "2028-02", "2026-12"]) {
      const grid = buildMonthGrid(month);
      expect(grid.length % 7).toBe(0);
      const days = grid.filter((cell) => cell !== null);
      expect(days.every((day) => day?.startsWith(month))).toBe(true);
    }
    expect(buildMonthGrid("2028-02").filter((cell) => cell !== null)).toHaveLength(29);
  });
});

describe("formatMonthLabel", () => {
  it("escribe el mes en español con mayúscula inicial", () => {
    expect(formatMonthLabel("2026-12")).toBe("Diciembre de 2026");
  });
});
