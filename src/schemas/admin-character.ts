import { z } from "zod";
import { MAX_QUALITIES, parseAliasLines, parseReferenceLines } from "@/modules/admin/characters";

const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .transform((value) => (value === "" ? null : value));

const pick = (message: string) => z.string().trim().min(1, message);

export const characterFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "El nombre es obligatorio.")
      .max(100, "El nombre admite hasta 100 caracteres."),
    nameInfo: optionalText(500, "Admite hasta 500 caracteres."),
    description: z
      .string()
      .trim()
      .min(1, "La descripción es obligatoria.")
      .max(4000, "La descripción admite hasta 4000 caracteres."),
    references: z
      .string()
      .transform(parseReferenceLines)
      .pipe(
        z
          .array(z.string().max(80, "Cada referencia admite hasta 80 caracteres."))
          .max(30, "Máximo 30 referencias."),
      ),
    aliases: z
      .string()
      .transform(parseAliasLines)
      .pipe(
        z
          .array(
            z.object({
              alias: z.string().max(80, "Cada nombre admite hasta 80 caracteres."),
              searchKey: z.string(),
            }),
          )
          .max(20, "Máximo 20 nombres de búsqueda."),
      ),
    gender: pick("Elige el género."),
    book: pick("Elige el libro."),
    epoch: pick("Elige la época."),
    jobs: z.array(z.string().trim().min(1)).min(1, "Elige al menos una ocupación."),
    peoples: z.array(z.string().trim().min(1)).min(1, "Elige al menos un pueblo."),
    qualities: z
      .array(z.string().trim().min(1))
      .min(1, "Elige 1 o 2 cualidades.")
      .max(MAX_QUALITIES, `Elige como máximo ${MAX_QUALITIES} cualidades.`),
    relationType: optionalText(100, "Valor no válido."),
    relationDetail: optionalText(60, "Admite hasta 60 caracteres."),
    status: z.enum(["draft", "reviewed", "published"], { error: "Elige un estado." }),
    isActive: z.boolean(),
  })
  .superRefine((value, ctx) => {
    if (value.relationType && !value.relationDetail) {
      ctx.addIssue({
        code: "custom",
        path: ["relationDetail"],
        message: "Escribe la persona de la relación.",
      });
    }
  })
  .transform((value) => ({
    ...value,
    // Sin tipo de relación no se guarda la persona.
    relationDetail: value.relationType ? value.relationDetail : null,
  }));

export type CharacterFormInput = z.output<typeof characterFormSchema>;

export function parseCharacterForm(formData: FormData) {
  const text = (name: string) => String(formData.get(name) ?? "");
  const list = (name: string) => formData.getAll(name).map(String);
  return characterFormSchema.safeParse({
    name: text("name"),
    nameInfo: text("name_info"),
    description: text("description"),
    references: text("references"),
    aliases: text("aliases"),
    gender: text("gender"),
    book: text("book"),
    epoch: text("epoch"),
    jobs: list("jobs"),
    peoples: list("peoples"),
    qualities: list("qualities"),
    relationType: text("relation_type"),
    relationDetail: text("relation_detail"),
    status: text("status"),
    isActive: formData.get("is_active") === "on",
  });
}

/** Valores en bruto para repintar el formulario si hay un error. Las listas van separadas por saltos de línea. */
export function rawCharacterFormValues(formData: FormData): Record<string, string> {
  const text = (name: string) => String(formData.get(name) ?? "");
  const list = (name: string) => formData.getAll(name).map(String).join("\n");
  return {
    name: text("name"),
    name_info: text("name_info"),
    description: text("description"),
    references: text("references"),
    aliases: text("aliases"),
    gender: text("gender"),
    book: text("book"),
    epoch: text("epoch"),
    jobs: list("jobs"),
    peoples: list("peoples"),
    qualities: list("qualities"),
    relation_type: text("relation_type"),
    relation_detail: text("relation_detail"),
    status: text("status"),
    is_active: formData.get("is_active") === "on" ? "on" : "",
  };
}

const FIELD_NAMES: Record<string, string> = {
  nameInfo: "name_info",
  relationType: "relation_type",
  relationDetail: "relation_detail",
  isActive: "is_active",
};

export function characterFieldErrors(error: z.ZodError): Record<string, string[]> {
  const flat = z.flattenError(error).fieldErrors as Record<string, string[] | undefined>;
  const result: Record<string, string[]> = {};
  for (const [key, messages] of Object.entries(flat)) {
    if (messages && messages.length > 0) result[FIELD_NAMES[key] ?? key] = messages;
  }
  return result;
}

export const optionFormSchema = z.object({
  value: z
    .string()
    .trim()
    .min(1, "Escribe el valor.")
    .max(80, "Admite hasta 80 caracteres."),
  feminineValue: optionalText(80, "Admite hasta 80 caracteres."),
});

export function parseOptionForm(formData: FormData) {
  return optionFormSchema.safeParse({
    value: String(formData.get("value") ?? ""),
    feminineValue: String(formData.get("feminine_value") ?? ""),
  });
}