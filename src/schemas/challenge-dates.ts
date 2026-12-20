import { z } from "zod";

/** Respuesta de las funciones get_*_dates: lista de fechas YYYY-MM-DD. */
export const challengeDatesSchema = z
  .array(z.object({ challenge_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }))
  .transform((rows) => rows.map((row) => row.challenge_date));
