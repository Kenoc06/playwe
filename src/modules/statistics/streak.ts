import type { GameModeId } from "@/config/games";
import { addDays, getChallengeDate } from "@/lib/date/panama";
import type { PlayRecord } from "./records";

/**
 * Desafíos que hay que ganar el mismo día para sumar a la racha (especificación 9.2).
 * Cambiar esta lista cambia la regla de la racha.
 */
export const STREAK_MODES: readonly GameModeId[] = ["word", "character", "crossword"];

/** Un desafío suma a la racha solo si se ganó el mismo día de su fecha, en hora de Panamá. */
export function countsForStreak(record: PlayRecord): boolean {
  if (record.result !== "won" || record.finishedAt === null) return false;
  try {
    return getChallengeDate(new Date(record.finishedAt)) === record.date;
  } catch {
    return false;
  }
}

/** Fechas en las que se ganaron los tres desafíos ese mismo día, de la más antigua a la más reciente. */
export function completedDays(records: readonly PlayRecord[]): string[] {
  const modesByDate = new Map<string, Set<GameModeId>>();
  for (const record of records) {
    if (!countsForStreak(record)) continue;
    const modes = modesByDate.get(record.date) ?? new Set<GameModeId>();
    modes.add(record.mode);
    modesByDate.set(record.date, modes);
  }
  return [...modesByDate]
    .filter(([, modes]) => STREAK_MODES.every((mode) => modes.has(mode)))
    .map(([date]) => date)
    .sort();
}

export type StreakInfo = {
  /** Días seguidos hasta hoy. Sigue "viva" si ayer se completó y hoy aún no. */
  current: number;
  best: number;
  lastCompleted: string | null;
};

export function computeStreak(days: readonly string[], today: string): StreakInfo {
  const valid = [...new Set(days)].filter((day) => day <= today).sort();
  if (valid.length === 0) return { current: 0, best: 0, lastCompleted: null };

  let best = 1;
  let run = 1;
  for (let index = 1; index < valid.length; index += 1) {
    run = valid[index] === addDays(valid[index - 1], 1) ? run + 1 : 1;
    best = Math.max(best, run);
  }

  const set = new Set(valid);
  const yesterday = addDays(today, -1);
  let cursor = set.has(today) ? today : set.has(yesterday) ? yesterday : null;
  let current = 0;
  while (cursor !== null && set.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -1);
  }

  return { current, best, lastCompleted: valid[valid.length - 1] };
}

export type TodayStatus = "new" | "done" | "lost";

/** Estado de hoy en cada desafío de la racha. */
export function todayStatuses(
  records: readonly PlayRecord[],
  today: string,
): { mode: GameModeId; status: TodayStatus }[] {
  return STREAK_MODES.map((mode) => {
    const record = records.find((item) => item.mode === mode && item.date === today);
    if (!record) return { mode, status: "new" };
    if (record.result === "lost") return { mode, status: "lost" };
    return { mode, status: countsForStreak(record) ? "done" : "new" };
  });
}

export type StreakSummary = StreakInfo & {
  today: { mode: GameModeId; status: TodayStatus }[];
  doneToday: number;
};

export function buildStreakSummary(records: readonly PlayRecord[], today: string): StreakSummary {
  const today_ = todayStatuses(records, today);
  return {
    ...computeStreak(completedDays(records), today),
    today: today_,
    doneToday: today_.filter((item) => item.status === "done").length,
  };
}
