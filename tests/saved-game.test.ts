import { describe, expect, it } from "vitest";
import { loadSavedGame, wordGameKey } from "@/modules/word-game/saved-game";
import { formatElapsed } from "@/lib/date/format";

const valid = {
  v: 1,
  guesses: [{ word: "CASA", statuses: ["absent", "correct", "absent", "correct"] }],
  status: "playing",
  startedAt: 1000,
  finishedAt: null,
};

describe("loadSavedGame", () => {
  it("lee una partida guardada válida", () => {
    expect(loadSavedGame(JSON.stringify(valid), 4)).toEqual(valid);
  });
  it("descarta datos vacíos o dañados", () => {
    expect(loadSavedGame(null, 4)).toBeNull();
    expect(loadSavedGame("{no es json", 4)).toBeNull();
  });
  it("descarta otra versión de formato", () => {
    expect(loadSavedGame(JSON.stringify({ ...valid, v: 2 }), 4)).toBeNull();
  });
  it("descarta partidas que no coinciden con la longitud de la palabra", () => {
    expect(loadSavedGame(JSON.stringify(valid), 5)).toBeNull();
  });
});

describe("wordGameKey", () => {
  it("cada fecha tiene su propia clave", () => {
    expect(wordGameKey("2026-12-17")).toBe("playwe:v1:word:2026-12-17");
  });
});

describe("formatElapsed", () => {
  it("formatea minutos y segundos", () => {
    expect(formatElapsed(42_000)).toBe("00:42");
  });
  it("incluye horas cuando pasa de una hora", () => {
    expect(formatElapsed(3_725_000)).toBe("1:02:05");
  });
  it("nunca devuelve valores negativos", () => {
    expect(formatElapsed(-1)).toBe("00:00");
  });
});
