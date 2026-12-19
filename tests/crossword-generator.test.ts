import { describe, expect, it } from "vitest";
import { generateCrossword, normalizeWord, validateBoard } from "../src/modules/crossword-game";

const SIX = ["CASA", "SALA", "MESA", "ARENA", "LUNA", "SOL"];
const SEVEN = [...SIX, "RIO"];

function solve(words: string[]) {
  const result = generateCrossword(words);
  if (!result.ok) throw new Error(result.problems.join(" "));
  return result.board;
}

const count = (board: ReturnType<typeof solve>, orientation: "across" | "down") =>
  board.entries.filter((entry) => entry.orientation === orientation).length;

describe("normalizeWord", () => {
  it("quita tildes y conserva la Ñ", () => {
    expect(normalizeWord("Carmí")).toBe("CARMI");
    expect(normalizeWord(" señal ")).toBe("SEÑAL");
    expect(normalizeWord("ñandú")).toBe("ÑANDU");
    expect(normalizeWord("n\u0303u")).toBe("ÑU");
  });
});

describe("generateCrossword", () => {
  it("genera 6 palabras con 3 horizontales y 3 verticales", () => {
    const board = solve(SIX);
    expect(board.entries).toHaveLength(6);
    expect(count(board, "across")).toBe(3);
    expect(count(board, "down")).toBe(3);
    expect(validateBoard(board)).toEqual([]);
  });

  it("genera 7 palabras con 4 y 3", () => {
    const board = solve(SEVEN);
    expect(board.entries).toHaveLength(7);
    expect([count(board, "across"), count(board, "down")].sort()).toEqual([3, 4]);
    expect(validateBoard(board)).toEqual([]);
  });

  it("es determinista con la misma semilla", () => {
    expect(solve(SIX).rows).toEqual(solve(SIX).rows);
  });

  it("rechaza cantidades distintas de 6 o 7", () => {
    const result = generateCrossword(SIX.slice(0, 5));
    expect(result.ok).toBe(false);
  });

  it("rechaza palabras repetidas", () => {
    const result = generateCrossword(["CASA", "CASA", "MESA", "ARENA", "LUNA", "SOL"]);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.problems.join(" ")).toContain("repetida");
  });

  it("rechaza palabras con espacios", () => {
    const result = generateCrossword(["CASA", "MESA", "ARENA", "LUNA", "SOL", "NO SIRVE"]);
    expect(result.ok).toBe(false);
  });

  it("señala la palabra sin letras en común", () => {
    const result = generateCrossword([...SIX, "WWW"]);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.problematicWords).toContain("WWW");
  });
});

describe("validateBoard", () => {
  it("detecta un tablero alterado", () => {
    const board = solve(SIX);
    const tampered = {
      ...board,
      rows: board.rows.map((row) => row.replace(/[A-ZÑ]/, "Z")),
    };
    expect(validateBoard(tampered).length).toBeGreaterThan(0);
  });
});
