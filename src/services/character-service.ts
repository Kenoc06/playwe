import "server-only";
import { z } from "zod";
import { isValidChallengeDate } from "@/lib/date/panama";
import { createClient } from "@/lib/supabase/server";
import {
  characterNameRowSchema,
  characterSheetSchema,
  guessResultSchema,
  type CharacterGuessResult,
  type CharacterName,
  type CharacterSheet,
} from "@/schemas/character";
import { challengeDatesSchema } from "@/schemas/challenge-dates";

/** null si no se pudo cargar. */
export async function getCharacterNames(): Promise<CharacterName[] | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_character_names");
  if (error) return null;
  const parsed = z.array(characterNameRowSchema).safeParse(data ?? []);
  return parsed.success ? parsed.data : null;
}

/** null si no se pudo comprobar. */
export async function hasDailyCharacter(date: string): Promise<boolean | null> {
  if (!isValidChallengeDate(date)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("daily_character_exists", { p_date: date });
  if (error || typeof data !== "boolean") return null;
  return data;
}

export type GuessOutcome =
  { status: "ok"; result: CharacterGuessResult } | { status: "empty" } | { status: "error" };

export async function compareDailyGuess(date: string, characterId: string): Promise<GuessOutcome> {
  if (!isValidChallengeDate(date)) return { status: "error" };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("compare_daily_character_guess", {
    p_date: date,
    p_guess_id: characterId,
  });
  if (error) return { status: "error" };
  if (data === null) return { status: "empty" };
  const parsed = guessResultSchema.safeParse(data);
  return parsed.success ? { status: "ok", result: parsed.data } : { status: "error" };
}

/** null si el personaje no existe o no se pudo cargar. */
export async function getCharacterSheet(characterId: string): Promise<CharacterSheet | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_character_sheet", {
    p_character_id: characterId,
  });
  if (error || data === null) return null;
  const parsed = characterSheetSchema.safeParse(data);
  return parsed.success ? parsed.data : null;
}

/** null si no se pudo elegir un personaje. */
export async function getRandomCharacterId(excludeId: string | null): Promise<string | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_random_character_id", {
    p_exclude_id: excludeId,
  });
  if (error || typeof data !== "string") return null;
  return data;
}

/** Compara un intento con un personaje objetivo concreto (modo aleatorio). */
export async function compareGuess(targetId: string, characterId: string): Promise<GuessOutcome> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("compare_character_guess", {
    p_guess_id: characterId,
    p_target_id: targetId,
  });
  if (error) return { status: "error" };
  if (data === null) return { status: "empty" };
  const parsed = guessResultSchema.safeParse(data);
  return parsed.success ? { status: "ok", result: parsed.data } : { status: "error" };
}

/** Fechas con personaje publicado (hoy y anteriores), de la más reciente a la más antigua. */
export async function getCharacterDates(): Promise<string[] | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_character_dates");
  if (error) return null;

  const parsed = challengeDatesSchema.safeParse(data ?? []);
  return parsed.success ? parsed.data : null;
}
