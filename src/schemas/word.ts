import { z } from "zod";

export const dailyWordSchema = z
  .object({
    challenge_date: z.string(),
    word: z.string().regex(/^[A-ZÑ]{3,12}$/),
    hint: z.string().min(1),
    meaning: z.string().nullable(),
  })
  .transform((row) => ({
    date: row.challenge_date,
    word: row.word,
    hint: row.hint,
    meaning: row.meaning,
  }));

export type DailyWord = z.output<typeof dailyWordSchema>;

export const randomWordSchema = z.object({
  word: z.string().regex(/^[A-ZÑ]{3,12}$/),
  hint: z.string().min(1),
  meaning: z.string().nullable(),
});

export type RandomWord = z.infer<typeof randomWordSchema>;
