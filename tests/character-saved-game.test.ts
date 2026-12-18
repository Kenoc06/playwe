import { describe, expect, it } from "vitest";
import {
  EMPTY_CHARACTER_GAME,
  characterGameKey,
  loadCharacterGame,
  recordGuess,
} from "@/modules/character-game/saved-game";
import type { CharacterGuessResult, CharacterSheet } from "@/schemas/character";

const ID_A = "11111111-1111-4111-8111-111111111111";
const ID_B = "22222222-2222-4222-8222-222222222222";

const wrong: CharacterGuessResult = {
  id: ID_A,
  name: "Salomón",
  correct: false,
  tags: [{ slug: "genero", name: "Género", values: ["Masculino"], status: "green" }],
};
const right: CharacterGuessResult = { ...wrong, id: ID_B, name: "David", correct: true };
const sheet: CharacterSheet = {
  id: ID_B,
  name: "David",
  nameInfo: null,
  description: "Segundo rey de Israel.",
  references: ["1 Samuel"],
  tags: [],
};

describe("recordGuess", () => {
  it("el primer intento inicia el cronómetro", () => {
    const game = recordGuess(EMPTY_CHARACTER_GAME, wrong, null, {
      clickedAt: 1000,
      receivedAt: 1200,
    });
    expect(game.status).toBe("playing");
    expect(game.startedAt).toBe(1000);
    expect(game.finishedAt).toBeNull();
    expect(game.guesses).toHaveLength(1);
  });

  it("los intentos siguientes conservan la hora de inicio y el orden", () => {
    const first = recordGuess(EMPTY_CHARACTER_GAME, wrong, null, {
      clickedAt: 1000,
      receivedAt: 1200,
    });
    const second = recordGuess(first, { ...wrong, id: ID_B, name: "Otro" }, null, {
      clickedAt: 5000,
      receivedAt: 5200,
    });
    expect(second.startedAt).toBe(1000);
    expect(second.guesses.map((guess) => guess.name)).toEqual(["Salomón", "Otro"]);
  });

  it("permite intentos repetidos", () => {
    const first = recordGuess(EMPTY_CHARACTER_GAME, wrong, null, { clickedAt: 1, receivedAt: 2 });
    const second = recordGuess(first, wrong, null, { clickedAt: 3, receivedAt: 4 });
    expect(second.guesses).toHaveLength(2);
  });

  it("al acertar detiene el cronómetro y guarda la ficha", () => {
    const first = recordGuess(EMPTY_CHARACTER_GAME, wrong, null, {
      clickedAt: 1000,
      receivedAt: 1200,
    });
    const won = recordGuess(first, right, sheet, { clickedAt: 9000, receivedAt: 9300 });
    expect(won.status).toBe("won");
    expect(won.finishedAt).toBe(9300);
    expect(won.sheet).toEqual(sheet);
  });

  it("después de acertar no admite más intentos", () => {
    const won = recordGuess(EMPTY_CHARACTER_GAME, right, sheet, { clickedAt: 1, receivedAt: 2 });
    expect(recordGuess(won, wrong, null, { clickedAt: 3, receivedAt: 4 })).toBe(won);
  });
});

describe("loadCharacterGame", () => {
  it("recupera una partida guardada", () => {
    const won = recordGuess(EMPTY_CHARACTER_GAME, right, sheet, { clickedAt: 1, receivedAt: 2 });
    expect(loadCharacterGame(JSON.stringify(won))).toEqual(won);
  });
  it("descarta datos vacíos, dañados o de otra versión", () => {
    expect(loadCharacterGame(null)).toBeNull();
    expect(loadCharacterGame("{no es json")).toBeNull();
    expect(loadCharacterGame(JSON.stringify({ ...EMPTY_CHARACTER_GAME, v: 2 }))).toBeNull();
  });
});

describe("characterGameKey", () => {
  it("cada fecha tiene su propia clave", () => {
    expect(characterGameKey("2026-12-18")).toBe("playwe:v1:character:2026-12-18");
  });
});
