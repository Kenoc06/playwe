import "server-only";
import { isValidChallengeDate } from "@/lib/date/panama";
import { createClient } from "@/lib/supabase/server";
import { crosswordPuzzleSchema, type CrosswordPuzzle } from "@/schemas/crossword";

export type DailyCrosswordResult =
  { status: "ok"; puzzle: CrosswordPuzzle } | { status: "empty" } | { status: "error" };

export async function getDailyCrossword(date: string): Promise<DailyCrosswordResult> {
  if (!isValidChallengeDate(date)) return { status: "error" };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_daily_crossword", { p_date: date });

  if (error) return { status: "error" };
  if (!data) return { status: "empty" };

  const parsed = crosswordPuzzleSchema.safeParse(data);
  return parsed.success ? { status: "ok", puzzle: parsed.data } : { status: "error" };
}
