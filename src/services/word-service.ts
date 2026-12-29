import "server-only";
import { isValidChallengeDate } from "@/lib/date/panama";
import { createClient } from "@/lib/supabase/server";
import { dailyWordSchema, randomWordSchema, type DailyWord, type RandomWord } from "@/schemas/word";
import { challengeDatesSchema } from "@/schemas/challenge-dates";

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

/** Fechas con palabra publicada (hoy y anteriores), de la más reciente a la más antigua. */
export async function getWordDates(): Promise<string[] | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_word_dates");
  if (error) return null;

  const parsed = challengeDatesSchema.safeParse(data ?? []);
  return parsed.success ? parsed.data : null;
}

export async function getRandomWord(exclude: string | null): Promise<RandomWord | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_random_word", { p_exclude: exclude });
  if (error || !data || data.length === 0) return null;
  const parsed = randomWordSchema.safeParse(data[0]);
  return parsed.success ? parsed.data : null;
}
