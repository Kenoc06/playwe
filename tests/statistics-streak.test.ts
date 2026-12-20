import { describe, expect, it } from "vitest";
import {
  buildStreakSummary,
  completedDays,
  computeStreak,
  countsForStreak,
  todayStatuses,
  type PlayRecord,
} from "../src/modules/statistics";

/** Instante a la hora indicada en Panamá (UTC-5, sin horario de verano). */
const at = (date: string, hour: number) =>
  Date.parse(`${date}T${String(hour).padStart(2, "0")}:00:00-05:00`);

function won(mode: PlayRecord["mode"], date: string, finishedAt = at(date, 12)): PlayRecord {
  return {
    mode,
    date,
    result: "won",
    attempts: mode === "crossword" ? null : 3,
    timeMs: 60000,
    finishedAt,
  };
}

const fullDay = (date: string): PlayRecord[] => [
  won("word", date),
  won("character", date),
  won("crossword", date),
];

describe("countsForStreak", () => {
  it("cuenta una victoria el mismo día", () => {
    expect(countsForStreak(won("word", "2026-12-18"))).toBe(true);
  });

  it("respeta la medianoche de Panamá", () => {
    const lastSecond = Date.parse("2026-12-18T23:59:59-05:00");
    const midnight = Date.parse("2026-12-19T00:00:00-05:00");
    expect(countsForStreak(won("word", "2026-12-18", lastSecond))).toBe(true);
    expect(countsForStreak(won("word", "2026-12-18", midnight))).toBe(false);
  });

  it("no cuenta fechas anteriores jugadas después", () => {
    expect(countsForStreak(won("word", "2026-12-18", at("2026-12-19", 9)))).toBe(false);
  });

  it("no cuenta derrotas ni resultados sin hora de fin", () => {
    expect(countsForStreak({ ...won("word", "2026-12-18"), result: "lost" })).toBe(false);
    expect(countsForStreak({ ...won("word", "2026-12-18"), finishedAt: null })).toBe(false);
  });

  it("no falla con horas absurdas", () => {
    expect(countsForStreak(won("word", "2026-12-18", 1e20))).toBe(false);
  });
});

describe("completedDays", () => {
  it("devuelve los días con los tres desafíos ganados, ordenados", () => {
    const records = [...fullDay("2026-12-18"), ...fullDay("2026-12-17")];
    expect(completedDays(records)).toEqual(["2026-12-17", "2026-12-18"]);
  });

  it("no cuenta un día al que le falta un modo", () => {
    expect(completedDays([won("word", "2026-12-18"), won("character", "2026-12-18")])).toEqual([]);
  });

  it("no cuenta un día con la palabra perdida", () => {
    const records = [
      { ...won("word", "2026-12-18"), result: "lost" as const },
      won("character", "2026-12-18"),
      won("crossword", "2026-12-18"),
    ];
    expect(completedDays(records)).toEqual([]);
  });

  it("no cuenta un modo terminado al día siguiente", () => {
    const records = [
      won("word", "2026-12-18"),
      won("character", "2026-12-18"),
      won("crossword", "2026-12-18", at("2026-12-19", 9)),
    ];
    expect(completedDays(records)).toEqual([]);
  });
});

describe("computeStreak", () => {
  it("sin días, todo en cero", () => {
    expect(computeStreak([], "2026-12-17")).toEqual({ current: 0, best: 0, lastCompleted: null });
  });

  it("cuenta días seguidos hasta hoy", () => {
    expect(computeStreak(["2026-12-15", "2026-12-16", "2026-12-17"], "2026-12-17")).toEqual({
      current: 3,
      best: 3,
      lastCompleted: "2026-12-17",
    });
  });

  it("sigue viva si ayer se completó y hoy aún no", () => {
    const streak = computeStreak(["2026-12-15", "2026-12-16"], "2026-12-17");
    expect(streak.current).toBe(2);
  });

  it("se reinicia si pasó un día entero sin completar, pero conserva la mejor", () => {
    const streak = computeStreak(["2026-12-14", "2026-12-15"], "2026-12-17");
    expect(streak.current).toBe(0);
    expect(streak.best).toBe(2);
  });

  it("un hueco corta la racha actual", () => {
    const days = ["2026-12-10", "2026-12-11", "2026-12-12", "2026-12-14", "2026-12-15"];
    expect(computeStreak(days, "2026-12-15")).toEqual({
      current: 2,
      best: 3,
      lastCompleted: "2026-12-15",
    });
  });

  it("ignora fechas futuras y repetidas", () => {
    const streak = computeStreak(["2026-12-16", "2026-12-18", "2026-12-16"], "2026-12-16");
    expect(streak).toEqual({ current: 1, best: 1, lastCompleted: "2026-12-16" });
  });

  it("cruza el cambio de año", () => {
    expect(computeStreak(["2026-12-31", "2027-01-01"], "2027-01-01").current).toBe(2);
  });
});

describe("todayStatuses / buildStreakSummary", () => {
  it("sin partidas, todo pendiente", () => {
    expect(todayStatuses([], "2026-12-19").map((item) => item.status)).toEqual([
      "new",
      "new",
      "new",
    ]);
  });

  it("distingue hecho y perdido", () => {
    const records = [
      { ...won("word", "2026-12-19"), result: "lost" as const },
      won("character", "2026-12-19"),
    ];
    expect(todayStatuses(records, "2026-12-19").map((item) => item.status)).toEqual([
      "lost",
      "done",
      "new",
    ]);
  });

  it("resume racha viva y avance de hoy", () => {
    const records = [...fullDay("2026-12-17"), ...fullDay("2026-12-18"), won("word", "2026-12-19")];
    const summary = buildStreakSummary(records, "2026-12-19");
    expect(summary.current).toBe(2);
    expect(summary.best).toBe(2);
    expect(summary.lastCompleted).toBe("2026-12-18");
    expect(summary.doneToday).toBe(1);
  });
});
