import { z } from "zod";

export const characterNameRowSchema = z
  .object({
    id: z.string().uuid(),
    primary_name: z.string(),
    aliases: z.array(z.string()),
  })
  .transform((row) => ({ id: row.id, name: row.primary_name, aliases: row.aliases }));

export type CharacterName = z.output<typeof characterNameRowSchema>;

export const tagStatusSchema = z.enum(["green", "yellow", "red"]);
export type TagStatus = z.infer<typeof tagStatusSchema>;

export const guessResultSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  correct: z.boolean(),
  tags: z.array(
    z.object({
      slug: z.string(),
      name: z.string(),
      values: z.array(z.string()),
      status: tagStatusSchema,
    }),
  ),
});

export type CharacterGuessResult = z.infer<typeof guessResultSchema>;

export const guessInputSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  characterId: z.string().uuid(),
});

export const characterSheetSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  nameInfo: z.string().nullable(),
  description: z.string(),
  references: z.array(z.string()),
  tags: z.array(
    z.object({
      slug: z.string(),
      name: z.string(),
      values: z.array(z.string()),
    }),
  ),
});

export type CharacterSheet = z.infer<typeof characterSheetSchema>;

export const startRandomInputSchema = z.object({
  excludeId: z.string().uuid().nullable(),
});

export const randomGuessInputSchema = z.object({
  targetId: z.string().uuid(),
  characterId: z.string().uuid(),
});
