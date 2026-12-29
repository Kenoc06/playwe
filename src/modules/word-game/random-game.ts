import { z } from "zod";
import { randomWordSchema, type RandomWord } from "@/schemas/word";
import { loadSavedGame, type SavedWordGame } from "./saved-game";

export const RANDOM_WORD_KEY = "playwe:v1:word-random";

export type RandomWordState = { v: 1; challenge: RandomWord; game: SavedWordGame };

const stateSchema = z.object({ v: z.literal(1), challenge: randomWordSchema, game: z.unknown() });

/** null = todavía no hay partida (o el dato está dañado). */
export function loadRandomWordState(raw: string | null): RandomWordState | null {
  if (!raw) return null;
  try {
    const parsed = stateSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return null;
    const { challenge } = parsed.data;
    const game = loadSavedGame(JSON.stringify(parsed.data.game), Array.from(challenge.word).length);
    return game ? { v: 1, challenge, game } : null;
  } catch {
    return null;
  }
}
