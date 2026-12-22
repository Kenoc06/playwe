import "server-only";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { normalizeBankStatus, type BankWordStatus } from "@/modules/admin/crosswords";
import { fail, ok, type ServiceResult } from "@/modules/admin/result";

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