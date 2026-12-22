import "server-only";
import { z } from "zod";
import { getChallengeDate } from "@/lib/date/panama";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  bankWordDeleteBlockReason,
  bankWordTextLockReason,
  effectiveCrosswordStatus,
  normalizeBankStatus,
  type BankWordStatus,
  type CrosswordStatus,
} from "@/modules/admin/crosswords";
import { fail, ok, type ServiceResult } from "@/modules/admin/result";
import type { BankWordFormInput } from "@/schemas/admin-crossword";

type Client = ReturnType<typeof createAdminClient>;

const isUnique = (error: { code?: string } | null) => error?.code === "23505";

// ---------- Banco de palabras ----------

export type BankWord = {
  id: string;
  word: string;
  clue: string;
  reference: string;
  status: BankWordStatus;
  usedBy: number;
};

const bankRow = z.object({
  id: z.uuid(),
  word: z.string(),
  clue: z.string(),
  biblical_reference: z.string(),
  status: z.string(),
  crossword_entries: z.array(z.object({ count: z.number() })),
});

const BANK_SELECT = "id, word, clue, biblical_reference, status, crossword_entries(count)";

const toBankWord = (row: z.output<typeof bankRow>): BankWord => ({
  id: row.id,
  word: row.word,
  clue: row.clue,
  reference: row.biblical_reference,
  status: normalizeBankStatus(row.status),
  usedBy: row.crossword_entries[0]?.count ?? 0,
});

export async function listBankWords(actor: string): Promise<ServiceResult<BankWord[]>> {
  const supabase = createAdminClient(actor);
  const rows: z.output<typeof bankRow>[] = [];
  // Se lee por tramos de 1000 (el máximo que devuelve Supabase por consulta).
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from("crossword_words")
      .select(BANK_SELECT)
      .order("word")
      .order("clue")
      .range(from, from + 999);
    if (error) return fail("No se pudo cargar el banco de palabras.");
    const parsed = z.array(bankRow).safeParse(data ?? []);
    if (!parsed.success) return fail("El banco de palabras tiene un formato inesperado.");
    rows.push(...parsed.data);
    if (parsed.data.length < 1000) break;
  }
  return ok(rows.map(toBankWord));
}

export async function getBankWord(actor: string, id: string): Promise<BankWord | null> {
  const { data } = await createAdminClient(actor)
    .from("crossword_words")
    .select(BANK_SELECT)
    .eq("id", id)
    .maybeSingle();
  const parsed = bankRow.safeParse(data);
  return parsed.success ? toBankWord(parsed.data) : null;
}

export async function createBankWord(
  actor: string,
  input: BankWordFormInput,
): Promise<ServiceResult<{ id: string }>> {
  const { data, error } = await createAdminClient(actor)
    .from("crossword_words")
    .insert({
      word: input.word,
      clue: input.clue,
      biblical_reference: input.reference,
      status: input.status,
    })
    .select("id")
    .single();
  if (isUnique(error)) return fail(`Ya existe ${input.word} con esa misma adivinanza.`);
  if (error || !data) return fail("No se pudo crear la palabra.");
  return ok({ id: data.id as string });
}

export async function updateBankWord(
  actor: string,
  id: string,
  input: BankWordFormInput,
): Promise<ServiceResult<{ id: string }>> {
  const current = await getBankWord(actor, id);
  if (!current) return fail("La palabra ya no existe.");
  if (current.word !== input.word) {
    const blocked = bankWordTextLockReason(current.usedBy);
    if (blocked) return fail(blocked);
  }

  const { data, error } = await createAdminClient(actor)
    .from("crossword_words")
    .update({
      word: input.word,
      clue: input.clue,
      biblical_reference: input.reference,
      status: input.status,
    })
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (isUnique(error)) return fail(`Ya existe ${input.word} con esa misma adivinanza.`);
  if (error || !data) return fail("No se pudo guardar la palabra.");
  return ok({ id });
}

export async function deleteBankWord(actor: string, id: string): Promise<ServiceResult<null>> {
  const current = await getBankWord(actor, id);
  if (!current) return fail("La palabra ya no existe.");
  const blocked = bankWordDeleteBlockReason(current.usedBy);
  if (blocked) return fail(blocked);

  const { error } = await createAdminClient(actor).from("crossword_words").delete().eq("id", id);
  if (error?.code === "23503") return fail("La palabra está en uso y no se puede eliminar.");
  if (error) return fail("No se pudo eliminar la palabra.");
  return ok(null);
}

// ---------- Crucigramas ----------

export type AdminCrosswordEntry = {
  id: string;
  wordId: string;
  word: string;
  clue: string;
  reference: string;
  orientation: "across" | "down";
  row: number;
  column: number;
  length: number;
  number: number;
};

export type AdminCrossword = {
  id: string;
  assignedDate: string | null;
  /** Estado guardado (borrador, revisado o, con fecha, publicado). */
  storedStatus: string;
  /** Estado que se muestra: tiene en cuenta la fecha asignada. */
  status: CrosswordStatus;
  width: number;
  height: number;
  rows: string[];
  generation: string;
  entries: AdminCrosswordEntry[];
  updatedAt: string;
};

const wordRef = z.object({ word: z.string(), clue: z.string(), biblical_reference: z.string() });

const crosswordRow = z.object({
  id: z.uuid(),
  challenge_date: z.string().nullable(),
  status: z.string(),
  grid_width: z.number(),
  grid_height: z.number(),
  grid_data: z.object({ rows: z.array(z.string()) }),
  generation_status: z.string(),
  updated_at: z.string(),
  crossword_entries: z.array(
    z.object({
      id: z.uuid(),
      crossword_word_id: z.uuid(),
      orientation: z.enum(["across", "down"]),
      start_row: z.number(),
      start_column: z.number(),
      answer_length: z.number(),
      clue_number: z.number(),
      crossword_words: z.union([wordRef, z.array(wordRef)]),
    }),
  ),
});

const CROSSWORD_SELECT =
  "id, challenge_date, status, grid_width, grid_height, grid_data, generation_status, updated_at, crossword_entries(id, crossword_word_id, orientation, start_row, start_column, answer_length, clue_number, crossword_words(word, clue, biblical_reference))";

function toAdminCrossword(row: z.output<typeof crosswordRow>, today: string): AdminCrossword {
  const entries = row.crossword_entries
    .map((e) => {
      const w = Array.isArray(e.crossword_words) ? e.crossword_words[0] : e.crossword_words;
      return {
        id: e.id,
        wordId: e.crossword_word_id,
        word: w?.word ?? "",
        clue: w?.clue ?? "",
        reference: w?.biblical_reference ?? "",
        orientation: e.orientation,
        row: e.start_row,
        column: e.start_column,
        length: e.answer_length,
        number: e.clue_number,
      };
    })
    .sort((a, b) =>
      a.orientation === b.orientation ? a.number - b.number : a.orientation === "across" ? -1 : 1,
    );
  return {
    id: row.id,
    assignedDate: row.challenge_date,
    storedStatus: row.status,
    status: effectiveCrosswordStatus(row.status, row.challenge_date, today),
    width: row.grid_width,
    height: row.grid_height,
    rows: row.grid_data.rows,
    generation: row.generation_status,
    entries,
    updatedAt: row.updated_at,
  };
}

export async function listAdminCrosswords(actor: string): Promise<ServiceResult<AdminCrossword[]>> {
  const today = getChallengeDate();
  const { data, error } = await createAdminClient(actor)
    .from("crosswords")
    .select(CROSSWORD_SELECT)
    .order("challenge_date", { ascending: false, nullsFirst: true })
    .order("updated_at", { ascending: false });
  if (error) return fail("No se pudieron cargar los crucigramas.");
  const parsed = z.array(crosswordRow).safeParse(data ?? []);
  if (!parsed.success) return fail("Los crucigramas tienen un formato inesperado.");
  return ok(parsed.data.map((row) => toAdminCrossword(row, today)));
}

async function fetchCrossword(supabase: Client, id: string): Promise<AdminCrossword | null> {
  const { data, error } = await supabase
    .from("crosswords")
    .select(CROSSWORD_SELECT)
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;
  const parsed = crosswordRow.safeParse(data);
  return parsed.success ? toAdminCrossword(parsed.data, getChallengeDate()) : null;
}

export async function getAdminCrossword(actor: string, id: string): Promise<AdminCrossword | null> {
  return fetchCrossword(createAdminClient(actor), id);
}