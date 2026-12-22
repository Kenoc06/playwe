import "server-only";
import { z } from "zod";
import { getChallengeDate } from "@/lib/date/panama";
import { createAdminClient } from "@/lib/supabase/admin";
import { fail, ok, type ServiceResult } from "@/modules/admin/result";
import {
  assignBlockReason,
  deleteBlockReason,
  difficultyForLength,
  effectiveStatus,
  firstFreeDate,
  pickAssignedDate,
  unassignBlockReason,
  wordChangeBlockReason,
  type WordStatus,
} from "@/modules/admin/words";
import type { WordFormInput } from "@/schemas/admin-word";

export type AdminWord = {
  id: string;
  word: string;
  hint: string;
  meaning: string | null;
  category: string | null;
  difficulty: string | null;
  isActive: boolean;
  /** Estado guardado (borrador o revisada). */
  storedStatus: "draft" | "reviewed";
  /** Estado que se muestra: tiene en cuenta la fecha asignada. */
  status: WordStatus;
  assignedDate: string | null;
  updatedAt: string;
};

const wordRow = z.object({
  id: z.uuid(),
  word: z.string(),
  hint: z.string(),
  meaning: z.string().nullable(),
  category: z.string().nullable(),
  difficulty: z.string().nullable(),
  is_active: z.boolean(),
  status: z.string(),
  updated_at: z.string(),
  daily_words: z.array(z.object({ challenge_date: z.string() })),
});

const SELECT =
  "id, word, hint, meaning, category, difficulty, is_active, status, updated_at, daily_words(challenge_date)";

const NOT_FOUND = "La palabra ya no existe.";
const isUnique = (error: { code?: string } | null) => error?.code === "23505";

function toAdminWord(row: z.output<typeof wordRow>, today: string): AdminWord {
  const assignedDate = pickAssignedDate(row.daily_words.map((d) => d.challenge_date));
  const storedStatus = row.status === "draft" ? "draft" : "reviewed";
  return {
    id: row.id,
    word: row.word,
    hint: row.hint,
    meaning: row.meaning,
    category: row.category,
    difficulty: row.difficulty,
    isActive: row.is_active,
    storedStatus,
    status: effectiveStatus(row.status, assignedDate, today),
    assignedDate,
    updatedAt: row.updated_at,
  };
}

export async function listAdminWords(actor: string): Promise<ServiceResult<AdminWord[]>> {
  const supabase = createAdminClient(actor);
  const today = getChallengeDate();
  const rows: z.output<typeof wordRow>[] = [];

  // Se lee por tramos de 1000 (el máximo que devuelve Supabase por consulta).
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from("words")
      .select(SELECT)
      .order("word")
      .range(from, from + 999);
    if (error) {
      console.error("listAdminWords:", error.code, error.message, error.details, error.hint);
      return fail("No se pudieron cargar las palabras.");
    }
    const parsed = z.array(wordRow).safeParse(data ?? []);
    if (!parsed.success) return fail("Las palabras tienen un formato inesperado.");
    rows.push(...parsed.data);
    if (parsed.data.length < 1000) break;
  }
  return ok(rows.map((row) => toAdminWord(row, today)));
}

export async function getAdminWord(actor: string, id: string): Promise<AdminWord | null> {
  const { data, error } = await createAdminClient(actor)
    .from("words")
    .select(SELECT)
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;
  const parsed = wordRow.safeParse(data);
  return parsed.success ? toAdminWord(parsed.data, getChallengeDate()) : null;
}

/** Primer día desde hoy (hora de Panamá) sin palabra asignada. */
export async function getNextFreeWordDate(actor: string): Promise<string> {
  const today = getChallengeDate();
  const { data } = await createAdminClient(actor)
    .from("daily_words")
    .select("challenge_date")
    .gte("challenge_date", today);
  return firstFreeDate(new Set((data ?? []).map((row) => row.challenge_date as string)), today);
}

export async function createWord(
  actor: string,
  input: WordFormInput,
): Promise<ServiceResult<{ id: string }>> {
  const { data, error } = await createAdminClient(actor)
    .from("words")
    .insert({
      word: input.word,
      hint: input.hint,
      meaning: input.meaning,
      category: input.category,
      difficulty: difficultyForLength(input.word.length),
      status: input.status,
      is_active: input.isActive,
    })
    .select("id")
    .single();

  if (isUnique(error)) return fail(`Ya existe la palabra ${input.word}.`);
  if (error || !data) return fail("No se pudo crear la palabra.");
  return ok({ id: data.id as string });
}

export async function updateWord(
  actor: string,
  id: string,
  input: WordFormInput,
): Promise<ServiceResult<{ id: string }>> {
  const current = await getAdminWord(actor, id);
  if (!current) return fail(NOT_FOUND);

  const blocked = wordChangeBlockReason(
    current,
    { word: input.word, status: input.status, isActive: input.isActive },
    getChallengeDate(),
  );
  if (blocked) return fail(blocked);

  const { data, error } = await createAdminClient(actor)
    .from("words")
    .update({
      word: input.word,
      hint: input.hint,
      meaning: input.meaning,
      category: input.category,
      difficulty: difficultyForLength(input.word.length),
      status: input.status,
      is_active: input.isActive,
    })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (isUnique(error)) return fail(`Ya existe la palabra ${input.word}.`);
  if (error) return fail("No se pudo guardar la palabra.");
  if (!data) return fail(NOT_FOUND);
  return ok({ id });
}

export async function deleteWord(actor: string, id: string): Promise<ServiceResult<null>> {
  const current = await getAdminWord(actor, id);
  if (!current) return fail(NOT_FOUND);

  const blocked = deleteBlockReason(current.assignedDate, getChallengeDate());
  if (blocked) return fail(blocked);

  const { error } = await createAdminClient(actor).from("words").delete().eq("id", id);
  if (error?.code === "23503") return fail("La palabra está en uso y no se puede eliminar.");
  if (error) return fail("No se pudo eliminar la palabra.");
  return ok(null);
}

export async function assignWord(
  actor: string,
  id: string,
  date: string,
): Promise<ServiceResult<null>> {
  const supabase = createAdminClient(actor);
  const current = await getAdminWord(actor, id);
  if (!current) return fail(NOT_FOUND);

  const { data: taken } = await supabase
    .from("daily_words")
    .select("word_id")
    .eq("challenge_date", date)
    .maybeSingle();
  let takenBy: string | null = null;
  if (taken) {
    const { data: other } = await supabase
      .from("words")
      .select("word")
      .eq("id", taken.word_id)
      .maybeSingle();
    takenBy = (other?.word as string | undefined) ?? "otra palabra";
  }

  const blocked = assignBlockReason({
    status: current.storedStatus,
    isActive: current.isActive,
    assignedDate: current.assignedDate,
    targetDate: date,
    takenBy,
    today: getChallengeDate(),
  });
  if (blocked) return fail(blocked);

  const { error } = await supabase
    .from("daily_words")
    .insert({ word_id: id, challenge_date: date });
  if (isUnique(error)) return fail("Esa fecha acaba de ser ocupada por otra palabra.");
  if (error) return fail("No se pudo programar la palabra.");
  return ok(null);
}

export async function unassignWord(actor: string, id: string): Promise<ServiceResult<null>> {
  const current = await getAdminWord(actor, id);
  if (!current) return fail(NOT_FOUND);

  const blocked = unassignBlockReason(current.assignedDate, getChallengeDate());
  if (blocked) return fail(blocked);

  const { error } = await createAdminClient(actor)
    .from("daily_words")
    .delete()
    .eq("word_id", id)
    .eq("challenge_date", current.assignedDate!);
  if (error) return fail("No se pudo quitar la asignación.");
  return ok(null);
}
