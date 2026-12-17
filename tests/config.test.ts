import { describe, expect, it } from "vitest";
import { GAME_MODES, getGameMode } from "@/config/games";
import { parsePublicEnv } from "@/config/env.public";

describe("registro de modos de juego", () => {
  it("ids y rutas son únicos", () => {
    expect(new Set(GAME_MODES.map((m) => m.id)).size).toBe(GAME_MODES.length);
    expect(new Set(GAME_MODES.map((m) => m.href)).size).toBe(GAME_MODES.length);
  });
  it("getGameMode devuelve el modo pedido", () => {
    expect(getGameMode("crossword").href).toBe("/crucigrama");
  });
});

describe("parsePublicEnv", () => {
  const valid = {
    NEXT_PUBLIC_SUPABASE_URL: "https://abc.supabase.co",
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_x",
  };
  it("acepta variables válidas", () => {
    expect(parsePublicEnv(valid).NEXT_PUBLIC_SUPABASE_URL).toBe("https://abc.supabase.co");
  });
  it("falla si falta una variable", () => {
    expect(() =>
      parsePublicEnv({ ...valid, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: undefined }),
    ).toThrow();
  });
  it("falla si la URL no es válida", () => {
    expect(() => parsePublicEnv({ ...valid, NEXT_PUBLIC_SUPABASE_URL: "no-es-url" })).toThrow();
  });
});
