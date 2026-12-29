import { describe, expect, it } from "vitest";
import {
  RETENTION_DAYS,
  formatDuration,
  isRankingMode,
  rankingDates,
  rankingModeLabel,
} from "@/modules/admin/rankings";

describe("rankingDates", () => {
  it("devuelve hoy y los 6 días anteriores, hoy primero", () => {
    const dates = rankingDates("2026-12-22");
    expect(dates).toHaveLength(RETENTION_DAYS);
    expect(dates[0]).toBe("2026-12-22");
    expect(dates[6]).toBe("2026-12-16");
  });

  it("cruza el cambio de mes y de año", () => {
    const dates = rankingDates("2027-01-02");
    expect(dates[2]).toBe("2026-12-31");
    expect(dates[6]).toBe("2026-12-27");
  });
});

describe("formatDuration", () => {
  it("usa minutos y segundos", () => {
    expect(formatDuration(0)).toBe("0:00");
    expect(formatDuration(83000)).toBe("1:23");
    expect(formatDuration(61000)).toBe("1:01");
  });

  it("redondea al segundo más cercano", () => {
    expect(formatDuration(59600)).toBe("1:00");
  });

  it("agrega horas cuando pasa de 60 minutos", () => {
    expect(formatDuration(3723000)).toBe("1:02:03");
  });

  it("no muestra tiempos negativos", () => {
    expect(formatDuration(-500)).toBe("0:00");
  });
});

describe("modos de ranking", () => {
  it("solo acepta palabra y personaje", () => {
    expect(isRankingMode("word")).toBe(true);
    expect(isRankingMode("character")).toBe(true);
    expect(isRankingMode("crossword")).toBe(false);
    expect(isRankingMode("")).toBe(false);
  });

  it("da una etiqueta legible", () => {
    expect(rankingModeLabel("word")).toBe("Palabra");
    expect(rankingModeLabel("character")).toBe("Personaje");
  });
  it("solo acepta los tres modos diarios", () => {
    expect(isRankingMode("word")).toBe(true);
    expect(isRankingMode("character")).toBe(true);
    expect(isRankingMode("crossword")).toBe(true);
    expect(isRankingMode("")).toBe(false);
  });
});
