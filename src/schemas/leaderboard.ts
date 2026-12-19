import { z } from "zod";

export const publishScoreSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  name: z
    .string()
    .trim()
    .min(3)
    .max(20)
    .regex(/^[\p{L}\p{N} _.\-]+$/u),
  attempts: z.number().int().min(1).max(100),
  completionMs: z.number().int().min(0).max(86_400_000),
});

export type PublishScoreInput = z.infer<typeof publishScoreSchema>;

export const leaderboardRowSchema = z
  .object({
    display_name: z.string(),
    attempts: z.number(),
    completion_time_ms: z.number(),
  })
  .transform((row) => ({
    name: row.display_name,
    attempts: row.attempts,
    timeMs: row.completion_time_ms,
  }));

export type LeaderboardRow = z.output<typeof leaderboardRowSchema>;

export type PublishResult = { ok: true } | { ok: false; message: string };
