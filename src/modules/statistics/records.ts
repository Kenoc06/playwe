import { z } from "zod";
import { GAME_MODES, type GameModeId } from "@/config/games";
import { isValidChallengeDate } from "@/lib/date/panama";
import { modeStorageKey } from "@/modules/calendar/status";
import { PROGRESS_VERSION } from "@/modules/crossword-game/progress";

/** Un desafío terminado en este navegador (ganado o perdido). */
export type PlayRecord = {
  mode: GameModeId;
  /** Fecha del desafío (YYYY-MM-DD). */
  date: string;
  result: "won" | "lost";
  /** null en los modos que no cuentan intentos (crucigrama). */
  attempts: number | null;
  /** Tiempo de resolución en milisegundos, si se conoce. */
  timeMs: number | null;
  /** Momento en que terminó (milisegundos desde 1970), si se conoce. */
  finishedAt: number | null;
};

type ParsedGame = Pick<PlayRecord, "result" | "attempts" | "timeMs" | "finishedAt">;

const timestamp = z.number().nullable();

const wordSchema = z.object({
  v: z.literal(1),
  status: z.enum(["playing", "won", "lost"]),
  guesses: z.array(z.unknown()),
  startedAt: timestamp,
  finishedAt: timestamp,
});

const characterSchema = z.object({
  v: z.literal(1),
  status: z.enum(["playing", "won"]),
  guesses: z.array(z.unknown()),
  startedAt: timestamp,
  finishedAt: timestamp,
});

const crosswordSchema = z.object({
  version: z.literal(PROGRESS_VERSION),
  startedAt: timestamp,
  finishedAt: timestamp,
});

function parseJson(raw: string | null): unknown {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function duration(startedAt: number | null, finishedAt: number | null): number | null {
  if (startedAt === null || finishedAt === null) return null;
  return Math.max(0, finishedAt - startedAt);
}

function parseWord(raw: string | null): ParsedGame | null {
  const parsed = wordSchema.safeParse(parseJson(raw));
  if (!parsed.success) return null;
  const status = parsed.data.status;
  if (status === "playing") return null;
  const { guesses, startedAt, finishedAt } = parsed.data;
  return {
    result: status,
    attempts: guesses.length,
    timeMs: duration(startedAt, finishedAt),
    finishedAt,
  };
}

function parseCharacter(raw: string | null): ParsedGame | null {
  const parsed = characterSchema.safeParse(parseJson(raw));
  if (!parsed.success || parsed.data.status !== "won") return null;
  const { guesses, startedAt, finishedAt } = parsed.data;
  return {
    result: "won",
    attempts: guesses.length,
    timeMs: duration(startedAt, finishedAt),
    finishedAt,
  };
}

function parseCrossword(raw: string | null): ParsedGame | null {
  const parsed = crosswordSchema.safeParse(parseJson(raw));
  if (!parsed.success || parsed.data.finishedAt === null) return null;
  const { startedAt, finishedAt } = parsed.data;
  return { result: "won", attempts: null, timeMs: duration(startedAt, finishedAt), finishedAt };
}

/**
 * Cómo leer un desafío terminado de cada modo.
 * Al añadir un modo nuevo, TypeScript obliga a registrarlo aquí.
 */
const PARSERS: Record<GameModeId, (raw: string | null) => ParsedGame | null> = {
  word: parseWord,
  character: parseCharacter,
  crossword: parseCrossword,
};

const MODE_ORDER: readonly GameModeId[] = GAME_MODES.map((mode) => mode.id);

/** Orden por fecha y, dentro de una misma fecha, por el orden de los modos. */
export function compareRecords(a: PlayRecord, b: PlayRecord): number {
  return a.date.localeCompare(b.date) || MODE_ORDER.indexOf(a.mode) - MODE_ORDER.indexOf(b.mode);
}

export type RecordSource = {
  listKeys: (prefix: string) => string[];
  read: (key: string) => string | null;
};

/** Lee todos los desafíos terminados que hay guardados. Descarta lo dañado o en curso. */
export function collectRecords(source: RecordSource): PlayRecord[] {
  const records: PlayRecord[] = [];
  for (const mode of MODE_ORDER) {
    const prefix = modeStorageKey(mode, "");
    for (const key of source.listKeys(prefix)) {
      const date = key.slice(prefix.length);
      if (!isValidChallengeDate(date)) continue;
      const parsed = PARSERS[mode](source.read(key));
      if (parsed) records.push({ mode, date, ...parsed });
    }
  }
  return records.sort(compareRecords);
}

/** Texto estable para que React detecte cambios reales en los guardados. */
export function encodeRecords(records: readonly PlayRecord[]): string {
  return JSON.stringify(records);
}

export function decodeRecords(snapshot: string): PlayRecord[] {
  try {
    const parsed: unknown = JSON.parse(snapshot);
    return Array.isArray(parsed) ? (parsed as PlayRecord[]) : [];
  } catch {
    return [];
  }
}
