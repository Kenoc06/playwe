import type { GameModeId } from "@/config/games";
import { MAX_ATTEMPTS } from "@/modules/word-game";
import { compareRecords, type PlayRecord } from "./records";

/** Modos donde se puede perder. En los demás solo existen victorias. */
export const MODES_WITH_LOSSES: readonly GameModeId[] = ["word"];

/** Modos que cuentan intentos. */
export const MODES_WITH_ATTEMPTS: readonly GameModeId[] = ["word", "character"];

export type ModeStats = {
  mode: GameModeId;
  played: number;
  wins: number;
  losses: number;
  /** Porcentaje entero, o null si aún no hay partidas. */
  winRate: number | null;
  bestAttempts: number | null;
  bestTimeMs: number | null;
  /** Promedios calculados solo con las victorias. */
  averageAttempts: number | null;
  averageTimeMs: number | null;
};

function average(values: readonly number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function lowest(values: readonly number[]): number | null {
  return values.length === 0 ? null : Math.min(...values);
}

export function computeModeStats(records: readonly PlayRecord[], mode: GameModeId): ModeStats {
  const own = records.filter((record) => record.mode === mode);
  const won = own.filter((record) => record.result === "won");
  const attempts = won.flatMap((record) => (record.attempts === null ? [] : [record.attempts]));
  const times = won.flatMap((record) => (record.timeMs === null ? [] : [record.timeMs]));

  return {
    mode,
    played: own.length,
    wins: won.length,
    losses: own.length - won.length,
    winRate: own.length === 0 ? null : Math.round((won.length / own.length) * 100),
    bestAttempts: lowest(attempts),
    bestTimeMs: lowest(times),
    averageAttempts: average(attempts),
    averageTimeMs: average(times),
  };
}

/** Victorias seguidas (una tras otra, por fecha de desafío). */
export function winStreaks(
  records: readonly PlayRecord[],
  mode: GameModeId,
): { current: number; best: number } {
  const ordered = records.filter((record) => record.mode === mode).sort(compareRecords);
  let current = 0;
  let best = 0;
  for (const record of ordered) {
    current = record.result === "won" ? current + 1 : 0;
    best = Math.max(best, current);
  }
  return { current, best };
}

/** Cuántas veces se ganó la palabra en cada número de intentos, y cuántas se perdieron. */
export function wordAttemptsDistribution(records: readonly PlayRecord[]): {
  rows: { attempts: number; count: number }[];
  losses: number;
} {
  const words = records.filter((record) => record.mode === "word");
  const won = words.filter((record) => record.result === "won");
  return {
    rows: Array.from({ length: MAX_ATTEMPTS }, (_, index) => ({
      attempts: index + 1,
      count: won.filter((record) => record.attempts === index + 1).length,
    })),
    losses: words.length - won.length,
  };
}

/** Los desafíos terminados más recientes primero. */
export function recentHistory(records: readonly PlayRecord[], limit: number): PlayRecord[] {
  return [...records]
    .sort((a, b) => b.date.localeCompare(a.date) || compareRecords(a, b))
    .slice(0, limit);
}
