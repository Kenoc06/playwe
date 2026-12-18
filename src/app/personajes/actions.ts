"use server";

import { guessInputSchema, type CharacterGuessResult } from "@/schemas/character";
import { compareDailyGuess } from "@/services/character-service";

export type GuessResponse =
  { ok: true; result: CharacterGuessResult } | { ok: false; message: string };

export async function guessDailyCharacter(input: unknown): Promise<GuessResponse> {
  const parsed = guessInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Selecciona un personaje de la lista." };
  }
  const outcome = await compareDailyGuess(parsed.data.date, parsed.data.characterId);
  if (outcome.status === "ok") return { ok: true, result: outcome.result };
  return {
    ok: false,
    message:
      outcome.status === "empty"
        ? "Este desafío no está disponible."
        : "No se pudo comprobar el intento. Inténtalo de nuevo.",
  };
}
