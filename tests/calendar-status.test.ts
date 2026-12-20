import { describe, expect, it } from "vitest";
import {
  decodeStatus,
  encodeStatus,
  modeStorageKey,
  summarizeCharacterGame,
  summarizeModeStatus,
  summarizeWordGame,
} from "../src/modules/calendar/status";
import { emptyProgress, serializeProgress } from "../src/modules/crossword-game/progress";

const wordGame = (status: "playing" | "won" | "lost", guesses: number) =>
  JSON.stringify({
    v: 1,
    guesses: Array.from({ length: guesses }, () => ({
      word: "AB",
      statuses: ["absent", "absent"],
    })),
    status,
    startedAt: guesses > 0 ? 1 : null,
    finishedAt: status === "playing" ? null : 2,
  });

describe("summarizeWordGame", () => {
  it("distingue ganada, perdida, en curso y nueva", () => {
    expect(summarizeWordGame(wordGame("won", 3))).toBe("done");
    expect(summarizeWordGame(wordGame("lost", 7))).toBe("lost");
    expect(summarizeWordGame(wordGame("playing", 2))).toBe("started");
    expect(summarizeWordGame(wordGame("playing", 0))).toBe("new");
  });

  it("tolera datos vacíos, dañados o de otra versión", () => {
    expect(summarizeWordGame(null)).toBe("new");
    expect(summarizeWordGame("{no es json")).toBe("new");
    expect(summarizeWordGame(JSON.stringify({ v: 2, guesses: [], status: "won" }))).toBe("new");
  });
});

describe("summarizeCharacterGame", () => {
  it("distingue ganada, en curso y nueva", () => {
    const base = { v: 1, startedAt: 1, finishedAt: null, sheet: null };
    expect(summarizeCharacterGame(JSON.stringify({ ...base, guesses: [{}], status: "won" }))).toBe(
      "done",
    );
    expect(
      summarizeCharacterGame(JSON.stringify({ ...base, guesses: [{}], status: "playing" })),
    ).toBe("started");
    expect(
      summarizeCharacterGame(JSON.stringify({ ...base, guesses: [], status: "playing" })),
    ).toBe("new");
    expect(summarizeCharacterGame(null)).toBe("new");
  });
});

describe("summarizeModeStatus", () => {
  it("lee el crucigrama con el resumen de su módulo", () => {
    const done = serializeProgress({ ...emptyProgress(), startedAt: 1, finishedAt: 2 });
    const started = serializeProgress({ ...emptyProgress(), letters: { "0,0": "A" } });
    expect(summarizeModeStatus("crossword", done)).toBe("done");
    expect(summarizeModeStatus("crossword", started)).toBe("started");
    expect(summarizeModeStatus("crossword", null)).toBe("new");
  });
});

describe("modeStorageKey", () => {
  it("usa las mismas claves que cada juego", () => {
    expect(modeStorageKey("word", "2026-12-18")).toBe("playwe:v1:word:2026-12-18");
    expect(modeStorageKey("character", "2026-12-18")).toBe("playwe:v1:character:2026-12-18");
    expect(modeStorageKey("crossword", "2026-12-18")).toBe("playwe:v1:crossword:2026-12-18");
  });
});

describe("encodeStatus / decodeStatus", () => {
  it("ida y vuelta para todos los estados", () => {
    for (const status of ["new", "started", "done", "lost"] as const) {
      expect(decodeStatus(encodeStatus(status))).toBe(status);
    }
    expect(decodeStatus("-")).toBeNull();
    expect(decodeStatus(undefined)).toBeNull();
  });
});
