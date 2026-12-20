import { describe, expect, it } from "vitest";
import {
  computeModeStats,
  recentHistory,
  winStreaks,
  wordAttemptsDistribution,
  type PlayRecord,
} from "../src/modules/statistics";

function record(
  mode: PlayRecord["mode"],
  date: string,
  result: PlayRecord["result"],
  attempts: number | null,
  timeMs: number | null,
): PlayRecord {
  return { mode, date, result, attempts, timeMs, finishedAt: null };
}

const words = [
  record("word", "2026-12-15", "won", 3, 60000),
  record("word", "2026-12-16", "won", 5, 120000),
  record("word", "2026-12-17", "lost", 7, 300000),
];

describe("computeModeStats", () => {
  it("calcula jugadas, victorias, derrotas y porcentaje", () => {
    const stats = computeModeStats(words, "word");
    expect(stats.played).toBe(3);
    expect(stats.wins).toBe(2);
    expect(stats.losses).toBe(1);
    expect(stats.winRate).toBe(67);
  });

  it("los mejores resultados y promedios usan solo las victorias", () => {
    const stats = computeModeStats(words, "word");
    expect(stats.bestAttempts).toBe(3);
    expect(stats.bestTimeMs).toBe(60000);
    expect(stats.averageAttempts).toBe(4);
    expect(stats.averageTimeMs).toBe(90000);
  });

  it("sin partidas todo es null", () => {
    expect(computeModeStats([], "word")).toEqual({
      mode: "word",
      played: 0,
      wins: 0,
      losses: 0,
      winRate: null,
      bestAttempts: null,
      bestTimeMs: null,
      averageAttempts: null,
      averageTimeMs: null,
    });
  });

  it("no mezcla modos", () => {
    const stats = computeModeStats(
      [...words, record("crossword", "2026-12-17", "won", null, 200000)],
      "crossword",
    );
    expect(stats.played).toBe(1);
    expect(stats.bestAttempts).toBeNull();
    expect(stats.bestTimeMs).toBe(200000);
  });
});

describe("wordAttemptsDistribution", () => {
  it("cuenta victorias por intentos y las derrotas", () => {
    const { rows, losses } = wordAttemptsDistribution(words);
    expect(rows).toHaveLength(7);
    expect(rows.find((row) => row.attempts === 3)?.count).toBe(1);
    expect(rows.find((row) => row.attempts === 5)?.count).toBe(1);
    expect(rows.find((row) => row.attempts === 4)?.count).toBe(0);
    expect(losses).toBe(1);
  });
});

describe("winStreaks", () => {
  it("cuenta victorias seguidas por fecha, aunque lleguen desordenadas", () => {
    const records = [
      record("word", "2026-12-18", "won", 4, 1),
      record("word", "2026-12-16", "won", 4, 1),
      record("word", "2026-12-17", "lost", 7, 1),
      record("word", "2026-12-15", "won", 4, 1),
    ];
    // Por fecha: 15 gana, 16 gana, 17 pierde, 18 gana.
    expect(winStreaks(records, "word")).toEqual({ current: 1, best: 2 });
  });

  it("sin partidas, en cero", () => {
    expect(winStreaks([], "word")).toEqual({ current: 0, best: 0 });
  });
});

describe("recentHistory", () => {
  it("devuelve lo más reciente primero y respeta el límite", () => {
    const records = [
      record("word", "2026-12-15", "won", 3, 1),
      record("character", "2026-12-15", "won", 3, 1),
      record("crossword", "2026-12-16", "won", null, 1),
      record("word", "2026-12-17", "won", 3, 1),
    ];
    expect(recentHistory(records, 3).map((item) => `${item.date}:${item.mode}`)).toEqual([
      "2026-12-17:word",
      "2026-12-16:crossword",
      "2026-12-15:word",
    ]);
  });
});
