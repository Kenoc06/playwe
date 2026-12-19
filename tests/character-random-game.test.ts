import { describe, expect, it } from "vitest";
import {
  IDLE_RANDOM_STATE,
  excludedTargetId,
  loadRandomState,
  recordRandomGuess,
  startRandomGame,
} from "@/modules/character-game/random-game";
import {
  EMPTY_CHARACTER_GAME,
  getElapsedMs,
  recordGuess,
} from "@/modules/character-game/saved-game";
import type { CharacterGuessResult } from "@/schemas/character";

const ID_A = "11111111-1111-4111-8111-111111111111";
const ID_B = "22222222-2222-4222-8222-222222222222";
const ID_C = "33333333-3333-4333-8333-333333333333";

const wrong: CharacterGuessResult = {
  id: ID_C,
  name: "Salomón",
  correct: false,
  tags: [{ slug: "genero", name: "Género", values: ["Masculino"], status: "green" }],
};
const right: CharacterGuessResult = { ...wrong, id: ID_A, name: "David", correct: true };

describe("modo aleatorio", () => {
  it("la primera partida no tiene personaje anterior", () => {
    const state = startRandomGame(IDLE_RANDOM_STATE, ID_A);
    expect(state.targetId).toBe(ID_A);
    expect(state.previousTargetId).toBeNull();
    expect(state.game).toEqual(EMPTY_CHARACTER_GAME);
  });

  it("la siguiente partida recuerda el personaje anterior para no repetirlo", () => {
    const first = startRandomGame(IDLE_RANDOM_STATE, ID_A);
    expect(excludedTargetId(first)).toBe(ID_A);
    const second = startRandomGame(first, ID_B);
    expect(second.targetId).toBe(ID_B);
    expect(second.previousTargetId).toBe(ID_A);
    expect(second.game).toEqual(EMPTY_CHARACTER_GAME);
  });

  it("registra los intentos sin cambiar el personaje objetivo", () => {
    const state = startRandomGame(IDLE_RANDOM_STATE, ID_A);
    const next = recordRandomGuess(state, wrong, null, { clickedAt: 10, receivedAt: 20 });
    expect(next.targetId).toBe(ID_A);
    expect(next.game.guesses).toHaveLength(1);
    expect(next.game.status).toBe("playing");
  });

  it("recupera una partida guardada y descarta datos inválidos", () => {
    const state = startRandomGame(IDLE_RANDOM_STATE, ID_A);
    expect(loadRandomState(JSON.stringify(state))).toEqual(state);
    expect(loadRandomState(null)).toBeNull();
    expect(loadRandomState("{no es json")).toBeNull();
    expect(loadRandomState(JSON.stringify({ ...state, v: 2 }))).toBeNull();
  });
});

describe("getElapsedMs", () => {
  it("es cero antes del primer intento", () => {
    expect(getElapsedMs(EMPTY_CHARACTER_GAME, 5000)).toBe(0);
  });
  it("corre mientras se juega", () => {
    const game = recordGuess(EMPTY_CHARACTER_GAME, wrong, null, {
      clickedAt: 1000,
      receivedAt: 1100,
    });
    expect(getElapsedMs(game, 4000)).toBe(3000);
  });
  it("se detiene al acertar", () => {
    const game = recordGuess(EMPTY_CHARACTER_GAME, right, null, {
      clickedAt: 1000,
      receivedAt: 3500,
    });
    expect(getElapsedMs(game, 99_000)).toBe(2500);
  });
});
