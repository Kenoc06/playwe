import { z } from "zod";
import {
  characterSheetSchema,
  guessResultSchema,
  type CharacterGuessResult,
  type CharacterSheet,
} from "@/schemas/character";

export const savedCharacterGameSchema = z.object({
  v: z.literal(1),
  guesses: z.array(guessResultSchema),
  status: z.enum(["playing", "won"]),
  startedAt: z.number().nullable(),
  finishedAt: z.number().nullable(),
  sheet: characterSheetSchema.nullable(),
});

export type SavedCharacterGame = z.infer<typeof savedCharacterGameSchema>;

export const EMPTY_CHARACTER_GAME: SavedCharacterGame = {
  v: 1,
  guesses: [],
  status: "playing",
  startedAt: null,
  finishedAt: null,
  sheet: null,
};

/** Cada fecha tiene su propia partida local. */
export function characterGameKey(date: string): string {
  return `playwe:v1:character:${date}`;
}

/** Guarda el nombre con el que ya se publicó el resultado de esa fecha. */
export function characterPublishedKey(date: string): string {
  return `playwe:v1:character-published:${date}`;
}

/** Devuelve null si el dato está dañado o es de otra versión. */
export function loadCharacterGame(raw: string | null): SavedCharacterGame | null {
  if (!raw) return null;
  try {
    const parsed = savedCharacterGameSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

type GuessTimes = {
  /** Momento en que el jugador eligió el personaje (inicia el cronómetro). */
  clickedAt: number;
  /** Momento en que llegó la respuesta (detiene el cronómetro si acertó). */
  receivedAt: number;
};

/** Registra un intento. Los intentos se guardan en orden cronológico. */
export function recordGuess(
  game: SavedCharacterGame,
  result: CharacterGuessResult,
  sheet: CharacterSheet | null,
  times: GuessTimes,
): SavedCharacterGame {
  if (game.status === "won") return game;
  const won = result.correct;
  return {
    v: 1,
    guesses: [...game.guesses, result],
    status: won ? "won" : "playing",
    startedAt: game.startedAt ?? times.clickedAt,
    finishedAt: won ? times.receivedAt : null,
    sheet: won ? sheet : null,
  };
}

/** Tiempo transcurrido: corre desde el primer intento y se detiene al acertar. */
export function getElapsedMs(game: SavedCharacterGame, nowMs: number | null): number {
  if (game.startedAt === null) return 0;
  return Math.max(0, (game.finishedAt ?? nowMs ?? game.startedAt) - game.startedAt);
}
