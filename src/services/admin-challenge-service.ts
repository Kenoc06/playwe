import "server-only";
import { addDays, getChallengeDate } from "@/lib/date/panama";
import { createAdminClient } from "@/lib/supabase/admin";
import { fail, ok, type ServiceResult } from "@/modules/admin/result";

export type ChallengeItem = { id: string; label: string; issue: string | null };

export type ChallengeDay = {
  date: string;
  word: ChallengeItem | null;
  character: ChallengeItem | null;
  crossword: ChallengeItem | null;
};

type One<T> = T | T[] | null;
const one = <T>(value: One<T>): T | null => (Array.isArray(value) ? (value[0] ?? null) : value);

/** Desafíos de hoy−3 a hoy+days, con avisos si lo asignado no se podría jugar. */
export async function getChallengeCalendar(
  actor: string,
  days: number,
): Promise<ServiceResult<ChallengeDay[]>> {
  const supabase = createAdminClient(actor);
  const today = getChallengeDate();
  const from = addDays(today, -3);
  const to = addDays(today, days);

  const [words, characters, crosswords] = await Promise.all([
    supabase
      .from("daily_words")
      .select("challenge_date, word_id, words(word, is_active)")
      .gte("challenge_date", from)
      .lte("challenge_date", to),
    supabase
      .from("daily_characters")
      .select("challenge_date, character_id, characters(primary_name, is_active, status)")
      .gte("challenge_date", from)
      .lte("challenge_date", to),
    supabase
      .from("crosswords")
      .select("id, challenge_date, status")
      .not("challenge_date", "is", null)
      .gte("challenge_date", from)
      .lte("challenge_date", to),
  ]);
  if (words.error || characters.error || crosswords.error) {
    return fail("No se pudieron cargar los desafíos.");
  }

  const wordByDate = new Map<string, ChallengeItem>();
  for (const row of words.data ?? []) {
    const w = one(row.words as One<{ word: string; is_active: boolean }>);
    wordByDate.set(row.challenge_date as string, {
      id: row.word_id as string,
      label: w?.word ?? "(sin datos)",
      issue: w && !w.is_active ? "Está desactivada: ese día no se podrá jugar." : null,
    });
  }

  const characterByDate = new Map<string, ChallengeItem>();
  for (const row of characters.data ?? []) {
    const c = one(
      row.characters as One<{ primary_name: string; is_active: boolean; status: string }>,
    );
    let issue: string | null = null;
    if (c && !c.is_active) issue = "Está desactivado: ese día no se podrá jugar.";
    else if (c && c.status !== "published") issue = "No está publicado: ese día no se podrá jugar.";
    characterByDate.set(row.challenge_date as string, {
      id: row.character_id as string,
      label: c?.primary_name ?? "(sin datos)",
      issue,
    });
  }

  const crosswordByDate = new Map<string, ChallengeItem>();
  for (const row of crosswords.data ?? []) {
    crosswordByDate.set(row.challenge_date as string, {
      id: row.id as string,
      label: "Crucigrama",
      issue: row.status !== "published" ? "No está publicado: ese día no se podrá jugar." : null,
    });
  }

  return ok(
    Array.from({ length: days + 4 }, (_, i) => {
      const date = addDays(from, i);
      return {
        date,
        word: wordByDate.get(date) ?? null,
        character: characterByDate.get(date) ?? null,
        crossword: crosswordByDate.get(date) ?? null,
      };
    }),
  );
}
