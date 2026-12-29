"use server";

import { publishScoreFromInput } from "@/services/leaderboard-service";

export async function publishCrosswordScore(input: unknown) {
  return publishScoreFromInput("crossword", input);
}
