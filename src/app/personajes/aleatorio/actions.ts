"use server";

import { randomGuessInputSchema, startRandomInputSchema } from "@/schemas/character";
import {
  compareGuess,
  getCharacterSheet,
  getRandomCharacterId,
} from "@/services/character-service";
import type { GuessResponse } from "../actions";

export type StartRandomResponse = { ok: true; targetId: string } | { ok: false; message: string };

export async function startRandomCharacter(input: unknown): Promise<StartRandomResponse> {
  const parsed = startRandomInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "No se pudo iniciar la partida." };

  const targetId = await getRandomCharacterId(parsed.data.excludeId);
  return targetId
    ? { ok: true, targetId }
    : { ok: false, message: "No se pudo iniciar la partida. Inténtalo de nuevo." };
}

export async function guessRandomCharacter(input: unknown): Promise<GuessResponse> {
  const parsed = randomGuessInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Selecciona un personaje de la lista." };
  }

  const outcome = await compareGuess(parsed.data.targetId, parsed.data.characterId);
  if (outcome.status === "ok") {
    const sheet = outcome.result.correct ? await getCharacterSheet(outcome.result.id) : null;
    return { ok: true, result: outcome.result, sheet };
  }
  return {
    ok: false,
    message:
      outcome.status === "empty"
        ? "Esta partida ya no está disponible. Empieza una nueva."
        : "No se pudo comprobar el intento. Inténtalo de nuevo.",
  };
}
