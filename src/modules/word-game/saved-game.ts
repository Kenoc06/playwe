import { z } from "zod";

const savedGameSchema = z.object({
  v: z.literal(1),
  guesses: z.array(
    z.object({
      word: z.string(),
      statuses: z.array(z.enum(["correct", "present", "absent"])),
    }),
  ),
  status: z.enum(["playing", "won", "lost"]),
  startedAt: z.number().nullable(),
  finishedAt: z.number().nullable(),
});

export type SavedWordGame = z.infer<typeof savedGameSchema>;

export const EMPTY_SAVED_GAME: SavedWordGame = {
  v: 1,
  guesses: [],
  status: "playing",
  startedAt: null,
  finishedAt: null,
};

/** Cada fecha tiene su propia partida local. */
export function wordGameKey(date: string): string {
  return `playwe:v1:word:${date}`;
}

/** Devuelve null si el dato está dañado, es de otra versión o no coincide con la palabra actual. */
export function loadSavedGame(raw: string | null, answerLength: number): SavedWordGame | null {
  if (!raw) return null;
  try {
    const parsed = savedGameSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return null;
    const consistent = parsed.data.guesses.every(
      (guess) =>
        Array.from(guess.word).length === answerLength && guess.statuses.length === answerLength,
    );
    return consistent ? parsed.data : null;
  } catch {
    return null;
  }
}

/** Guarda el nombre con el que ya se publicó el resultado de esa fecha. */
export function wordPublishedKey(date: string): string {
  return `playwe:v1:word-published:${date}`;
}
