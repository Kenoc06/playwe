import { z } from "zod";
import type { GameModeId } from "@/config/games";
import { characterGameKey } from "@/modules/character-game/saved-game";
import { progressStorageKey, summarizeProgress } from "@/modules/crossword-game/progress";
import { wordGameKey } from "@/modules/word-game/saved-game";

/** Estado de un desafío para este navegador. "lost" solo existe en la palabra. */
export type DayStatus = "new" | "started" | "done" | "lost";

/** Fechas con desafío publicado, por modo. */
export type ModeDates = Record<GameModeId, readonly string[]>;

const wordSummarySchema = z.object({
  v: z.literal(1),
  status: z.enum(["playing", "won", "lost"]),
  guesses: z.array(z.unknown()),
});

const characterSummarySchema = z.object({
  v: z.literal(1),
  status: z.enum(["playing", "won"]),
  guesses: z.array(z.unknown()),
});

function parseJson(raw: string | null): unknown {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function summarizeWordGame(raw: string | null): DayStatus {
  const parsed = wordSummarySchema.safeParse(parseJson(raw));
  if (!parsed.success) return "new";
  if (parsed.data.status === "won") return "done";
  if (parsed.data.status === "lost") return "lost";
  return parsed.data.guesses.length > 0 ? "started" : "new";
}

export function summarizeCharacterGame(raw: string | null): DayStatus {
  const parsed = characterSummarySchema.safeParse(parseJson(raw));
  if (!parsed.success) return "new";
  if (parsed.data.status === "won") return "done";
  return parsed.data.guesses.length > 0 ? "started" : "new";
}

/**
 * Cómo leer el guardado local de cada modo.
 * Al añadir un modo nuevo, TypeScript obliga a registrarlo aquí.
 */
const MODE_STATUS: Record<
  GameModeId,
  { key: (date: string) => string; summarize: (raw: string | null) => DayStatus }
> = {
  word: { key: wordGameKey, summarize: summarizeWordGame },
  character: { key: characterGameKey, summarize: summarizeCharacterGame },
  crossword: { key: progressStorageKey, summarize: summarizeProgress },
};

export function modeStorageKey(mode: GameModeId, date: string): string {
  return MODE_STATUS[mode].key(date);
}

export function summarizeModeStatus(mode: GameModeId, raw: string | null): DayStatus {
  return MODE_STATUS[mode].summarize(raw);
}

/** Código de una letra por estado, para comparar muchas fechas con una sola cadena. */
const CODES: Record<DayStatus, string> = { new: "n", started: "s", done: "d", lost: "l" };

/** Marca para "ese modo no tiene desafío en esa fecha". */
export const NO_CHALLENGE = "-";

export function encodeStatus(status: DayStatus): string {
  return CODES[status];
}

export function decodeStatus(code: string | undefined): DayStatus | null {
  const found = (Object.keys(CODES) as DayStatus[]).find((status) => CODES[status] === code);
  return found ?? null;
}
