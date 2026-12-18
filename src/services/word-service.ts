import "server-only";
import { isValidChallengeDate } from "@/lib/date/panama";
import { createClient } from "@/lib/supabase/server";
import { dailyWordSchema, type DailyWord } from "@/schemas/word";

export type DailyWordResult =
  { status: "ok"; challenge: DailyWord } | { status: "empty" } | { status: "error" };

export async function getDailyWord(date: string): Promise<DailyWordResult> {
  if (!isValidChallengeDate(date)) return { status: "error" };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_daily_word", { p_date: date });

  if (error) return { status: "error" };
  if (!data || data.length === 0) return { status: "empty" };

  const parsed = dailyWordSchema.safeParse(data[0]);
  return parsed.success ? { status: "ok", challenge: parsed.data } : { status: "error" };
}
