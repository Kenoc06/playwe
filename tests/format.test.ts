import { describe, expect, it } from "vitest";
import { formatChallengeDateLabel, formatCountdown } from "@/lib/date/format";

describe("formatCountdown", () => {
  it("formatea HH:MM:SS", () => {
    expect(formatCountdown(30_000)).toBe("00:00:30");
    expect(formatCountdown(2 * 3600_000 + 41 * 60_000 + 7_000)).toBe("02:41:07");
  });
  it("nunca devuelve valores negativos", () => {
    expect(formatCountdown(-5_000)).toBe("00:00:00");
  });
});

describe("formatChallengeDateLabel", () => {
  it("devuelve día de la semana y fecha en español", () => {
    expect(formatChallengeDateLabel("2026-12-17")).toBe("Jueves, 17 de diciembre");
  });
  it("rechaza fechas inválidas", () => {
    expect(() => formatChallengeDateLabel("2026-02-30")).toThrow();
  });
});
