import { describe, expect, it } from "vitest";
import { publishScoreSchema } from "@/schemas/leaderboard";
import { wordPublishedKey } from "@/modules/word-game/saved-game";

const base = { date: "2026-12-18", name: "Maria_01", attempts: 3, completionMs: 42_000 };

describe("publishScoreSchema", () => {
  it("acepta un resultado válido", () => {
    expect(publishScoreSchema.safeParse(base).success).toBe(true);
  });
  it("rechaza nombres demasiado cortos o largos", () => {
    expect(publishScoreSchema.safeParse({ ...base, name: "ab" }).success).toBe(false);
    expect(publishScoreSchema.safeParse({ ...base, name: "a".repeat(21) }).success).toBe(false);
  });
  it("recorta espacios y admite letras con Ñ", () => {
    const parsed = publishScoreSchema.parse({ ...base, name: "  Ñandú  " });
    expect(parsed.name).toBe("Ñandú");
  });
  it("rechaza símbolos raros en el nombre", () => {
    expect(publishScoreSchema.safeParse({ ...base, name: "<script>" }).success).toBe(false);
  });
  it("rechaza intentos o tiempos inválidos", () => {
    expect(publishScoreSchema.safeParse({ ...base, attempts: 0 }).success).toBe(false);
    expect(publishScoreSchema.safeParse({ ...base, completionMs: -1 }).success).toBe(false);
  });
});

describe("wordPublishedKey", () => {
  it("cada fecha tiene su propia clave", () => {
    expect(wordPublishedKey("2026-12-18")).toBe("playwe:v1:word-published:2026-12-18");
  });
});
