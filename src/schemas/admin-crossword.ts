import { z } from "zod";
import { normalizeWord, WORD_PATTERN } from "@/modules/crossword-game/words";

export const CROSSWORD_WORD_MESSAGE =
  "Usa de 3 a 12 letras, solo A-Z y Ñ, sin espacios ni números. Las tildes se quitan solas.";

export const bankWordFormSchema = z.object({
  word: z
    .string()
    .transform((value) => normalizeWord(value))
    .pipe(z.string().regex(WORD_PATTERN, CROSSWORD_WORD_MESSAGE)),
  clue: z
    .string()
    .trim()
    .min(1, "La adivinanza es obligatoria.")
    .max(300, "La adivinanza admite hasta 300 caracteres."),
  reference: z
    .string()
    .trim()
    .min(1, "La referencia bíblica es obligatoria.")
    .max(120, "La referencia admite hasta 120 caracteres."),
  status: z.enum(["draft", "reviewed"], { error: "Elige Borrador o Revisada." }),
});

export type BankWordFormInput = z.output<typeof bankWordFormSchema>;

export function parseBankWordForm(formData: FormData) {
  return bankWordFormSchema.safeParse({
    word: String(formData.get("word") ?? ""),
    clue: String(formData.get("clue") ?? ""),
    reference: String(formData.get("reference") ?? ""),
    status: String(formData.get("status") ?? ""),
  });
}

/** Lo escrito, para repintar el formulario si hay un error. */
export function rawBankWordValues(formData: FormData): Record<string, string> {
  const text = (name: string) => String(formData.get(name) ?? "");
  return { word: text("word"), clue: text("clue"), reference: text("reference"), status: text("status") };
}

export function bankWordFieldErrors(error: z.ZodError): Record<string, string[]> {
  const flat = z.flattenError(error).fieldErrors as Record<string, string[] | undefined>;
  const result: Record<string, string[]> = {};
  for (const [key, messages] of Object.entries(flat)) {
    if (messages && messages.length > 0) result[key] = messages;
  }
  return result;
}