import { z } from "zod";
import type { CharacterGuessResult, CharacterSheet } from "@/schemas/character";
import { EMPTY_CHARACTER_GAME, recordGuess, savedCharacterGameSchema } from "./saved-game";

const randomStateSchema = z.object({
  v: z.literal(1),
  targetId: z.string().uuid().nullable(),
  previousTargetId: z.string().uuid().nullable(),
  game: savedCharacterGameSchema,
});

export type RandomCharacterState = z.infer<typeof randomStateSchema>;

export const RANDOM_CHARACTER_KEY = "playwe:v1:character-random";

/** Sin partida en curso: todavía no se ha elegido personaje. */
export const IDLE_RANDOM_STATE: RandomCharacterState = {
  v: 1,
  targetId: null,
  previousTargetId: null,
  game: EMPTY_CHARACTER_GAME,
};

export function loadRandomState(raw: string | null): RandomCharacterState | null {
  if (!raw) return null;
  try {
    const parsed = randomStateSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/** Personaje que no debe repetirse en la siguiente partida. */
export function excludedTargetId(state: RandomCharacterState): string | null {
  return state.targetId ?? state.previousTargetId;
}

export function startRandomGame(
  previous: RandomCharacterState,
  targetId: string,
): RandomCharacterState {
  return {
    v: 1,
    targetId,
    previousTargetId: excludedTargetId(previous),
    game: EMPTY_CHARACTER_GAME,
  };
}

export function recordRandomGuess(
  state: RandomCharacterState,
  result: CharacterGuessResult,
  sheet: CharacterSheet | null,
  times: { clickedAt: number; receivedAt: number },
): RandomCharacterState {
  return { ...state, game: recordGuess(state.game, result, sheet, times) };
}
