"use server";

import { z } from "zod";
import { getRandomWord } from "@/services/word-service";

const excludeSchema = z
  .string()
  .regex(/^[A-ZÑ]{3,12}$/)
  .nullable()
  .catch(null);

export async function startRandomWord(exclude: unknown) {
  return getRandomWord(excludeSchema.parse(exclude));
}
