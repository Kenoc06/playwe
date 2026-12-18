"use server";

import { publishScoreSchema } from "@/schemas/leaderboard";
import { publishScore } from "@/services/leaderboard-service";

export type PublishResult = { ok: true } | { ok: false; message: string };

export async function publishWordScore(input: unknown): Promise<PublishResult> {
  const parsed = publishScoreSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: "El nombre debe tener entre 3 y 20 caracteres: letras, números, espacios, _ . o -",
    };
  }
  const saved = await publishScore("word", parsed.data);
  return saved
    ? { ok: true }
    : { ok: false, message: "No se pudo publicar. Inténtalo de nuevo más tarde." };
}
