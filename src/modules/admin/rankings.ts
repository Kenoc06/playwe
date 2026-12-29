import { addDays } from "@/lib/date/panama";

export const RANKING_MODES = [
  { value: "word", label: "Palabra" },
  { value: "character", label: "Personaje" },
  { value: "crossword", label: "Crucigrama" },
] as const;

export type RankingMode = (typeof RANKING_MODES)[number]["value"];

/** Los resultados se conservan solo los últimos 7 días (limpieza automática en Supabase). */
export const RETENTION_DAYS = 7;

export function isRankingMode(value: string): value is RankingMode {
  return RANKING_MODES.some((mode) => mode.value === value);
}

export function rankingModeLabel(mode: RankingMode): string {
  return RANKING_MODES.find((item) => item.value === mode)?.label ?? mode;
}

/** Fechas con ranking disponible: de hoy hacia atrás, RETENTION_DAYS días. */
export function rankingDates(today: string): string[] {
  return Array.from({ length: RETENTION_DAYS }, (_, i) => addDays(today, -i));
}

/** 83000 → "1:23"; 3723000 → "1:02:03". */
export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.round(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const ss = String(seconds).padStart(2, "0");
  if (hours > 0) return `${hours}:${String(minutes).padStart(2, "0")}:${ss}`;
  return `${minutes}:${ss}`;
}
