"use server";

import {
  guessInputSchema,
  type CharacterGuessResult,
  type CharacterSheet,
} from "@/schemas/character";
import { compareDailyGuess, getCharacterSheet } from "@/services/character-service";
import { publishScoreFromInput } from "@/services/leaderboard-service";

export type GuessResponse =
  | { ok: true; result: CharacterGuessResult; sheet: CharacterSheet | null }
  | { ok: false; message: string };

export async function guessDailyCharacter(input: unknown): Promise<GuessResponse> {
  const parsed = guessInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Selecciona un personaje de la lista." };
  }

  const outcome = await compareDailyGuess(parsed.data.date, parsed.data.characterId);
  if (outcome.status === "ok") {
    // La ficha solo se entrega cuando el intento es el personaje correcto.
    const sheet = outcome.result.correct ? await getCharacterSheet(outcome.result.id) : null;
    return { ok: true, result: outcome.result, sheet };
  }
  return {
    ok: false,
    message:
      outcome.status === "empty"
        ? "Este desafío no está disponible."
        : "No se pudo comprobar el intento. Inténtalo de nuevo.",
  };
}

export async function publishCharacterScore(input: unknown) {
  return publishScoreFromInput("character", input);
}
