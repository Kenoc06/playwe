import { z } from "zod";
import { isEntryCorrect } from "./board-model";
import type { BoardModel } from "./board-model";
import { normalizeWord } from "./words";

export const PROGRESS_VERSION = 1;

export const progressStorageKey = (date: string): string => `playwe:v1:crossword:${date}`;

export interface CrosswordProgress {
  version: 1;
  /** Letras escritas por el jugador: "fila,columna" -> letra */
  letters: Record<string, string>;
  completedEntryIds: string[];
  startedAt: number | null;
  finishedAt: number | null;
}

const storedSchema = z.object({
  version: z.literal(PROGRESS_VERSION),
  letters: z.record(z.string(), z.string()),
  completedEntryIds: z.array(z.string()),
  startedAt: z.number().nullable(),
  finishedAt: z.number().nullable(),
});

export function emptyProgress(): CrosswordProgress {
  return { version: 1, letters: {}, completedEntryIds: [], startedAt: null, finishedAt: null };
}

/** Convierte una tecla en una letra A-Z o Ñ (sin tildes); null si no es una letra. */
export function normalizeLetter(input: string): string | null {
  const single = input.normalize("NFC");
  if ([...single].length !== 1) return null;
  const letter = normalizeWord(single);
  return /^[A-ZÑ]$/.test(letter) ? letter : null;
}

/** Lee el guardado local de forma tolerante: nunca lanza y descarta lo inválido. */
export function parseProgress(raw: string | null, model: BoardModel): CrosswordProgress {
  if (!raw) return emptyProgress();

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return emptyProgress();
  }

  const parsed = storedSchema.safeParse(data);
  if (!parsed.success) return emptyProgress();

  const letters: Record<string, string> = {};
  for (const [key, value] of Object.entries(parsed.data.letters)) {
    if (model.cells.has(key) && /^[A-ZÑ]$/.test(value)) letters[key] = value;
  }

  const completedEntryIds = [...new Set(parsed.data.completedEntryIds)].filter((id) =>
    isEntryCorrect(model, letters, id),
  );

  const allDone = completedEntryIds.length === model.entries.length;
  const finishedAt = allDone ? parsed.data.finishedAt : null;
  const startedAt = parsed.data.startedAt ?? (finishedAt !== null ? finishedAt : null);

  return { version: 1, letters, completedEntryIds, startedAt, finishedAt };
}

export function serializeProgress(progress: CrosswordProgress): string {
  return JSON.stringify(progress);
}

/** Tiempo transcurrido: cuenta desde la primera letra y se congela al terminar. */
export function elapsedMs(progress: CrosswordProgress, now: number): number {
  if (progress.startedAt === null) return 0;
  const end = progress.finishedAt ?? now;
  return Math.max(0, end - progress.startedAt);
}

export type ProgressSummary = "done" | "started" | "new";

/** Resumen ligero del guardado local, sin necesitar el tablero (sirve para el historial). */
export function summarizeProgress(raw: string | null): ProgressSummary {
  if (!raw) return "new";
  try {
    const parsed = storedSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return "new";
    if (parsed.data.finishedAt !== null) return "done";
    const started = parsed.data.startedAt !== null || Object.keys(parsed.data.letters).length > 0;
    return started ? "started" : "new";
  } catch {
    return "new";
  }
}

/** Guarda el nombre con el que ya se publicó el resultado de esa fecha. */
export function crosswordPublishedKey(date: string): string {
  return `playwe:v1:crossword-published:${date}`;
}
