import { z } from "zod";
import { isValidChallengeDate } from "@/lib/date/panama";

export const WORD_FORMAT_MESSAGE =
  "Usa de 3 a 12 letras, solo A-Z y Ñ, sin espacios, números ni tildes.";

export const wordFormSchema = z.object({
  word: z
    .string()
    .trim()
    .regex(/^[A-Za-zÑñ]{3,12}$/, WORD_FORMAT_MESSAGE)
    .transform((value) => value.toLocaleUpperCase("es")),
  hint: z
    .string()
    .trim()
    .min(1, "La pista es obligatoria.")
    .max(300, "La pista admite hasta 300 caracteres."),
  meaning: z
    .string()
    .trim()
    .max(2000, "El significado admite hasta 2000 caracteres.")
    .transform((value) => (value === "" ? null : value)),
  category: z
    .string()
    .trim()
    .max(40, "La categoría admite hasta 40 caracteres.")
    .transform((value) => (value === "" ? null : value.toLocaleUpperCase("es"))),
  status: z.enum(["draft", "reviewed"], { error: "Elige Borrador o Revisada." }),
  isActive: z.boolean(),
});

export type WordFormInput = z.output<typeof wordFormSchema>;

export const wordIdSchema = z.uuid();

export const assignDateSchema = z
  .string()
  .refine(isValidChallengeDate, "Elige una fecha válida.");

export function parseWordForm(formData: FormData) {
  return wordFormSchema.safeParse({
    word: String(formData.get("word") ?? ""),
    hint: String(formData.get("hint") ?? ""),
    meaning: String(formData.get("meaning") ?? ""),
    category: String(formData.get("category") ?? ""),
    status: String(formData.get("status") ?? ""),
    isActive: formData.get("is_active") === "on",
  });
}

/** Lo escrito, para repintar el formulario si hay un error. */
export function rawWordFormValues(formData: FormData): Record<string, string> {
  const text = (name: string) => String(formData.get(name) ?? "");
  return {
    word: text("word"),
    hint: text("hint"),
    meaning: text("meaning"),
    category: text("category"),
    status: text("status"),
    is_active: formData.get("is_active") === "on" ? "on" : "",
  };
}

export function fieldErrorsOf(error: z.ZodError): Record<string, string[]> {
  const flat = z.flattenError(error).fieldErrors as Record<string, string[] | undefined>;
  const result: Record<string, string[]> = {};
  for (const [key, messages] of Object.entries(flat)) {
    if (messages && messages.length > 0) result[key === "isActive" ? "is_active" : key] = messages;
  }
  return result;
}