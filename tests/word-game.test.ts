import { describe, expect, it } from "vitest";
import {
  HINT_UNLOCK_AFTER_GUESSES,
  MAX_ATTEMPTS,
  applyGuess,
  buildKeyboardState,
  createInitialState,
  evaluateGuess,
  isHintUnlocked,
  validateGuess,
} from "@/modules/word-game";

describe("evaluateGuess", () => {
  it("marca verdes, amarillos y grises", () => {
    expect(evaluateGuess("AMAR", "ALMA")).toEqual(["correct", "present", "present", "absent"]);
  });
  it("una aparición no marca varias letras repetidas como correctas", () => {
    expect(evaluateGuess("AAAA", "CASA")).toEqual(["absent", "correct", "absent", "correct"]);
  });
  it("respeta la cantidad de apariciones disponibles en amarillo", () => {
    expect(evaluateGuess("ASAS", "CASA")).toEqual(["present", "present", "present", "absent"]);
  });
  it("funciona con la Ñ", () => {
    expect(evaluateGuess("NIÑA", "NIÑO")).toEqual(["correct", "correct", "correct", "absent"]);
    expect(evaluateGuess("ÑAO", "AÑO")).toEqual(["present", "present", "correct"]);
  });
  it("funciona con longitudes distintas", () => {
    expect(evaluateGuess("CAMINAR", "CAMINOS")).toEqual([
      "correct",
      "correct",
      "correct",
      "correct",
      "correct",
      "absent",
      "absent",
    ]);
  });
  it("lanza error si las longitudes no coinciden", () => {
    expect(() => evaluateGuess("CAS", "CASA")).toThrow();
  });
});

describe("validateGuess", () => {
  it("normaliza mayúsculas y acepta la Ñ", () => {
    expect(validateGuess("niño", 4)).toEqual({ ok: true, word: "NIÑO" });
  });
  it("rechaza longitudes incorrectas", () => {
    expect(validateGuess("CAS", 4)).toEqual({ ok: false, reason: "length" });
  });
  it("rechaza tildes, números y símbolos", () => {
    expect(validateGuess("CÁSA", 4)).toEqual({ ok: false, reason: "characters" });
    expect(validateGuess("CAS1", 4)).toEqual({ ok: false, reason: "characters" });
  });
});

describe("buildKeyboardState", () => {
  it("conserva el mejor estado de cada letra", () => {
    const state = buildKeyboardState([
      { word: "ASAS", statuses: ["present", "present", "present", "absent"] },
      { word: "COSA", statuses: ["correct", "absent", "correct", "correct"] },
    ]);
    expect(state).toEqual({ A: "correct", S: "correct", C: "correct", O: "absent" });
  });
});

describe("applyGuess", () => {
  it("gana al acertar", () => {
    const state = applyGuess(createInitialState(), "casa", "CASA");
    expect(state.status).toBe("won");
    expect(state.guesses[0].word).toBe("CASA");
  });
  it("pierde tras siete intentos fallidos", () => {
    let state = createInitialState();
    for (let i = 0; i < MAX_ATTEMPTS - 1; i++) {
      state = applyGuess(state, "ZZZZ", "CASA");
      expect(state.status).toBe("playing");
    }
    state = applyGuess(state, "ZZZZ", "CASA");
    expect(state.status).toBe("lost");
    expect(state.guesses).toHaveLength(MAX_ATTEMPTS);
  });
  it("acertar en el séptimo intento es victoria", () => {
    let state = createInitialState();
    for (let i = 0; i < MAX_ATTEMPTS - 1; i++) state = applyGuess(state, "ZZZZ", "CASA");
    expect(applyGuess(state, "CASA", "CASA").status).toBe("won");
  });
  it("no admite intentos después de terminar", () => {
    const state = applyGuess(createInitialState(), "CASA", "CASA");
    expect(() => applyGuess(state, "CASA", "CASA")).toThrow();
  });
  it("no registra intentos inválidos", () => {
    expect(() => applyGuess(createInitialState(), "CAS", "CASA")).toThrow();
  });
});

describe("isHintUnlocked", () => {
  it("la pista está oculta antes del umbral y visible desde él", () => {
    expect(isHintUnlocked(HINT_UNLOCK_AFTER_GUESSES - 1)).toBe(false);
    expect(isHintUnlocked(HINT_UNLOCK_AFTER_GUESSES)).toBe(true);
  });
});
