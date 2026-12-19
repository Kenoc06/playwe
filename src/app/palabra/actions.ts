"use server";

import { publishScoreFromInput } from "@/services/leaderboard-service";

export async function publishWordScore(input: unknown) {
  return publishScoreFromInput("word", input);
}
