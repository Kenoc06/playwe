import "server-only";
import { addDays, getChallengeDate } from "@/lib/date/panama";
import { createAdminClient } from "@/lib/supabase/admin";
import { fail, ok, type ServiceResult } from "@/modules/admin/result";
import { RETENTION_DAYS, type RankingMode } from "@/modules/admin/rankings";

export type RankingEntry = {
  id: string;
  displayName: string;
  attempts: number;
  completionMs: number;
  createdAt: string;
};

/** Resultados de un modo y una fecha, en el orden del ranking: intentos y luego tiempo. */
export async function listRankingEntries(
  actor: string,
  mode: RankingMode,
  date: string,
): Promise<ServiceResult<RankingEntry[]>> {
  const { data, error } = await createAdminClient(actor)
    .from("leaderboard_entries")
    .select("id, display_name, attempts, completion_time_ms, created_at")
    .eq("game_mode", mode)
    .eq("challenge_date", date)
    .order("attempts", { ascending: true })
    .order("completion_time_ms", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    console.error("listRankingEntries", error);
    return fail("No se pudo cargar el ranking.");
  }

  return ok(
    (data ?? []).map((row) => ({
      id: String(row.id),
      displayName: row.display_name as string,
      attempts: row.attempts as number,
      completionMs: row.completion_time_ms as number,
      createdAt: row.created_at as string,
    })),
  );
}

/** Cantidad de resultados por modo y fecha (clave "modo|fecha"). */
export async function getRankingCounts(actor: string): Promise<ServiceResult<Map<string, number>>> {
  const from = addDays(getChallengeDate(), -(RETENTION_DAYS - 1));
  const { data, error } = await createAdminClient(actor)
    .from("leaderboard_entries")
    .select("game_mode, challenge_date")
    .gte("challenge_date", from);

  if (error) {
    console.error("getRankingCounts", error);
    return fail("No se pudo cargar el resumen de rankings.");
  }

  const counts = new Map<string, number>();
  for (const row of data ?? []) {
    const key = `${row.game_mode}|${row.challenge_date}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return ok(counts);
}

/** Elimina un resultado. Devuelve su modo y fecha para volver al ranking correcto. */
export async function deleteRankingEntry(
  actor: string,
  id: string,
): Promise<ServiceResult<{ mode: string; date: string }>> {
  const { data, error } = await createAdminClient(actor).rpc("admin_delete_leaderboard_entry", {
    p_id: id,
  });

  if (error) {
    console.error("deleteRankingEntry", error);
    return fail("No se pudo eliminar el resultado.");
  }
  if (!data) return fail("El resultado ya no existe.");

  const removed = data as { game_mode: string; challenge_date: string };
  return ok({ mode: removed.game_mode, date: removed.challenge_date });
}
