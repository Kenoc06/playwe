import "server-only";
import { createClient } from "@/lib/supabase/server";
import {
  leaderboardRowSchema,
  publishScoreSchema,
  type LeaderboardRow,
  type PublishResult,
  type PublishScoreInput,
} from "@/schemas/leaderboard";
import { z } from "zod";

export type GameModeId = "word" | "character" | "crossword";

export async function publishScore(mode: GameModeId, input: PublishScoreInput): Promise<boolean> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("submit_leaderboard_entry", {
    p_game_mode: mode,
    p_challenge_date: input.date,
    p_display_name: input.name,
    p_attempts: input.attempts,
    p_completion_ms: input.completionMs,
  });
  return !error;
}

/** Devuelve null si no se pudo cargar. */
export async function getLeaderboard(
  mode: GameModeId,
  date: string,
): Promise<LeaderboardRow[] | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_leaderboard", {
    p_game_mode: mode,
    p_challenge_date: date,
  });
  if (error) return null;
  const parsed = z.array(leaderboardRowSchema).safeParse(data ?? []);
  return parsed.success ? parsed.data : null;
}

/** Valida los datos recibidos del navegador y publica el resultado. */
export async function publishScoreFromInput(
  mode: GameModeId,
  input: unknown,
): Promise<PublishResult> {
  const parsed = publishScoreSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: "El nombre debe tener entre 3 y 20 caracteres: letras, números, espacios, _ . o -",
    };
  }
  const saved = await publishScore(mode, parsed.data);
  return saved
    ? { ok: true }
    : { ok: false, message: "No se pudo publicar. Inténtalo de nuevo más tarde." };
}
