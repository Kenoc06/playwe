import { z } from "zod";

export const puzzleEntrySchema = z.object({
  id: z.string().min(1),
  number: z.number().int().min(1),
  orientation: z.enum(["across", "down"]),
  row: z.number().int().min(0),
  column: z.number().int().min(0),
  length: z.number().int().min(3).max(12),
  clue: z.string().min(1),
  reference: z.string().min(1),
});

export const crosswordPuzzleSchema = z
  .object({
    id: z.string().min(1),
    challengeDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    width: z.number().int().min(3).max(20),
    height: z.number().int().min(3).max(20),
    rows: z.array(z.string()),
    entries: z.array(puzzleEntrySchema).min(6).max(7),
  })
  .refine(
    (puzzle) =>
      puzzle.rows.length === puzzle.height &&
      puzzle.rows.every((row) => [...row].length === puzzle.width),
    { message: "Las filas no coinciden con las dimensiones del tablero" },
  );

export type PuzzleEntry = z.infer<typeof puzzleEntrySchema>;
export type CrosswordPuzzle = z.infer<typeof crosswordPuzzleSchema>;

export const crosswordDatesSchema = z
  .array(z.object({ challenge_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }))
  .transform((rows) => rows.map((row) => row.challenge_date));
