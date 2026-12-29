import { describe, expect, it } from "vitest";
import { loadRandomWordState } from "@/modules/word-game/random-game";
import { EMPTY_SAVED_GAME } from "@/modules/word-game/saved-game";

const state = {
  v: 1,
  challenge: { word: "ARCA", hint: "pista", meaning: null },
  game: EMPTY_SAVED_GAME,
};

describe("loadRandomWordState", () => {
  it("recupera una partida guardada", () => {
    expect(loadRandomWordState(JSON.stringify(state))).toEqual(state);
  });

  it("ignora datos vacíos o dañados", () => {
    expect(loadRandomWordState(null)).toBeNull();
    expect(loadRandomWordState("{no es json")).toBeNull();
    expect(loadRandomWordState(JSON.stringify({ ...state, game: {} }))).toBeNull();
  });
});
