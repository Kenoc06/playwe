import "server-only";
import { createClient } from "@/lib/supabase/server";
import {
  leaderboardRowSchema,
  type LeaderboardRow,
  type PublishScoreInput,
} from "@/schemas/leaderboard";
import { z } from "zod";

export type GameModeId = "word" | "character";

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
