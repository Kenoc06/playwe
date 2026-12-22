import { describe, expect, it } from "vitest";
import {
  bankWordDeleteBlockReason,
  bankWordTextLockReason,
  crosswordAssignBlockReason,
  crosswordLockedReason,
  crosswordUnassignBlockReason,
  effectiveCrosswordStatus,
  normalizeBankStatus,
  wordCountProblem,
} from "@/modules/admin/crosswords";
import { buildBoardFromPlacements, generateCrossword } from "@/modules/crossword-game";
import {
  generateInputSchema,
  parseBankWordForm,
  saveBoardInputSchema,
} from "@/schemas/admin-crossword";

const TODAY = "2026-12-21";
const ID = "3f2b8a52-5b0e-4a63-9d0a-6f7a1c1d2e3f";
const IDS = Array.from({ length: 6 }, (_, i) => `3f2b8a52-5b0e-4a63-9d0a-6f7a1c1d2e0${i}`);

describe("buildBoardFromPlacements", () => {
  const words = ["SOL", "LUZ"];

  it("construye, numera y valida un tablero correcto", () => {
    const { board, problems } = buildBoardFromPlacements(words, [
      { wordIndex: 0, orientation: "across", row: 0, column: 0 },
      { wordIndex: 1, orientation: "down", row: 0, column: 2 },
    ]);
    expect(problems).toEqual([]);
    expect(board.rows).toEqual(["SOL", "##U", "##Z"]);
    expect(board.intersections).toBe(1);
    expect(board.entries.map((e) => e.number)).toEqual([1, 2]);
  });

  it("mueve el tablero a la esquina superior izquierda", () => {
    const { board, problems } = buildBoardFromPlacements(words, [
      { wordIndex: 0, orientation: "across", row: 5, column: 7 },
      { wordIndex: 1, orientation: "down", row: 5, column: 9 },
    ]);
    expect(problems).toEqual([]);
    expect(board.rows).toEqual(["SOL", "##U", "##Z"]);
    expect(board.entries[0]).toMatchObject({ row: 0, column: 0 });
  });

  it("detecta letras que chocan", () => {
    const { problems } = buildBoardFromPlacements(words, [
      { wordIndex: 0, orientation: "across", row: 0, column: 0 },
      { wordIndex: 1, orientation: "down", row: 0, column: 1 },
    ]);
    expect(problems.some((p) => /chocan/.test(p))).toBe(true);
  });

  it("detecta palabras sin conectar", () => {
    const { problems } = buildBoardFromPlacements(words, [
      { wordIndex: 0, orientation: "across", row: 0, column: 0 },
      { wordIndex: 1, orientation: "down", row: 4, column: 6 },
    ]);
    expect(problems.length).toBeGreaterThan(0);
    expect(problems.join(" ")).toMatch(/conectado|intersección/);
  });

  it("detecta palabras sin colocar o repetidas", () => {
    expect(
      buildBoardFromPlacements(words, [
        { wordIndex: 0, orientation: "across", row: 0, column: 0 },
      ]).problems.join(" "),
    ).toMatch(/Falta colocar la palabra LUZ/);
    expect(
      buildBoardFromPlacements(words, [
        { wordIndex: 0, orientation: "across", row: 0, column: 0 },
        { wordIndex: 0, orientation: "down", row: 0, column: 0 },
      ]).problems.join(" "),
    ).toMatch(/dos veces/);
  });

  it("detecta palabras formadas sin querer por letras vecinas", () => {
    const { problems } = buildBoardFromPlacements(
      ["SOL", "OSO"],
      [
        { wordIndex: 0, orientation: "across", row: 0, column: 0 },
        { wordIndex: 1, orientation: "across", row: 1, column: 0 },
      ],
    );
    expect(problems.length).toBeGreaterThan(0);
  });

  it("acepta como entrada lo que genera el generador", () => {
    const list = ["ARCA", "NOE", "ABEL", "CAIN", "SARA", "ESAU"];
    const generated = generateCrossword(list, { seed: 3 });
    if (!generated.ok) return; // si este conjunto no genera, no hay nada que reconstruir
    const placements = generated.board.entries.map((e) => ({
      wordIndex: e.wordIndex,
      orientation: e.orientation,
      row: e.row,
      column: e.column,
    }));
    const rebuilt = buildBoardFromPlacements(list, placements);
    expect(rebuilt.problems).toEqual([]);
    expect(rebuilt.board.rows).toEqual(generated.board.rows);
  });
});

describe("estados y reglas de crucigramas", () => {
  it("deduce el estado de la fecha", () => {
    expect(effectiveCrosswordStatus("draft", null, TODAY)).toBe("draft");
    expect(effectiveCrosswordStatus("reviewed", null, TODAY)).toBe("reviewed");
    expect(effectiveCrosswordStatus("published", "2026-12-22", TODAY)).toBe("scheduled");
    expect(effectiveCrosswordStatus("published", TODAY, TODAY)).toBe("published");
    expect(effectiveCrosswordStatus("published", "2026-12-01", TODAY)).toBe("published");
  });

  it("solo se programa un crucigrama revisado, sin fecha, en un día libre", () => {
    const base = {
      storedStatus: "reviewed",
      assignedDate: null,
      targetDate: "2026-12-25",
      taken: false,
      today: TODAY,
    };
    expect(crosswordAssignBlockReason(base)).toBeNull();
    expect(crosswordAssignBlockReason({ ...base, storedStatus: "draft" })).toMatch(/Revisado/);
    expect(crosswordAssignBlockReason({ ...base, taken: true })).toMatch(/otro crucigrama/);
    expect(crosswordAssignBlockReason({ ...base, targetDate: "2026-12-20" })).toMatch(
      /hoy o una fecha futura/,
    );
    expect(crosswordAssignBlockReason({ ...base, assignedDate: "2026-12-30" })).toMatch(
      /Quita esa asignación/,
    );
    expect(crosswordAssignBlockReason({ ...base, assignedDate: "2026-12-01" })).toMatch(
      /ya se publicó/,
    );
  });

  it("solo se quitan asignaciones futuras", () => {
    expect(crosswordUnassignBlockReason("2026-12-22", TODAY)).toBeNull();
    expect(crosswordUnassignBlockReason(TODAY, TODAY)).toMatch(/no se puede quitar/);
    expect(crosswordUnassignBlockReason(null, TODAY)).toMatch(/no tiene fecha/);
  });

  it("con fecha no se modifica ni se elimina", () => {
    expect(crosswordLockedReason(null, TODAY)).toBeNull();
    expect(crosswordLockedReason("2026-12-22", TODAY)).toMatch(/Quita la asignación/);
    expect(crosswordLockedReason("2026-12-01", TODAY)).toMatch(/no se puede modificar/);
  });

  it("protege las palabras del banco en uso", () => {
    expect(bankWordTextLockReason(0)).toBeNull();
    expect(bankWordTextLockReason(2)).toMatch(/2 crucigramas/);
    expect(bankWordDeleteBlockReason(0)).toBeNull();
    expect(bankWordDeleteBlockReason(1)).toMatch(/1 crucigrama/);
  });

  it("normaliza el estado del banco y cuenta palabras", () => {
    expect(normalizeBankStatus("draft")).toBe("draft");
    expect(normalizeBankStatus("published")).toBe("reviewed");
    expect(wordCountProblem(6)).toBeNull();
    expect(wordCountProblem(7)).toBeNull();
    expect(wordCountProblem(5)).toMatch(/6 o 7/);
  });
});

function form(entries: Array<[string, string]>): FormData {
  const data = new FormData();
  for (const [k, v] of entries) data.append(k, v);
  return data;
}

describe("parseBankWordForm", () => {
  const valid: Array<[string, string]> = [
    ["word", "Éxodo"],
    ["clue", "Salida de Egipto"],
    ["reference", "Éxodo 12:41"],
    ["status", "reviewed"],
  ];

  it("quita tildes, pasa a mayúsculas y conserva la Ñ", () => {
    const result = parseBankWordForm(form(valid));
    expect(result.success && result.data.word).toBe("EXODO");
    const enye = parseBankWordForm(
      form(valid.map(([k, v]): [string, string] => (k === "word" ? [k, "dueño"] : [k, v]))),
    );
    expect(enye.success && enye.data.word).toBe("DUEÑO");
  });

  it("rechaza espacios, números, longitudes fuera de rango y campos vacíos", () => {
    for (const bad of ["dos palabras", "ab", "abcdefghijklm", "abc1"]) {
      const entries = valid.map(([k, v]): [string, string] => (k === "word" ? [k, bad] : [k, v]));
      expect(parseBankWordForm(form(entries)).success, bad).toBe(false);
    }
    for (const key of ["clue", "reference"]) {
      const entries = valid.map(([k, v]): [string, string] => (k === key ? [k, " "] : [k, v]));
      expect(parseBankWordForm(form(entries)).success).toBe(false);
    }
  });
});

describe("esquemas del constructor", () => {
  it("pide 6 o 7 palabras distintas", () => {
    expect(generateInputSchema.safeParse({ wordIds: IDS, seed: 1 }).success).toBe(true);
    expect(generateInputSchema.safeParse({ wordIds: IDS.slice(0, 5), seed: 1 }).success).toBe(
      false,
    );
    expect(
      generateInputSchema.safeParse({ wordIds: [...IDS.slice(0, 5), IDS[0]], seed: 1 }).success,
    ).toBe(false);
  });

  it("valida las posiciones al guardar", () => {
    const placements = IDS.map((_, i) => ({
      wordIndex: i,
      orientation: "across" as const,
      row: i,
      column: 0,
    }));
    expect(
      saveBoardInputSchema.safeParse({
        wordIds: IDS,
        placements,
        crosswordId: null,
        origin: "generated",
      }).success,
    ).toBe(true);
    expect(
      saveBoardInputSchema.safeParse({
        wordIds: IDS,
        placements,
        crosswordId: ID,
        origin: "edited",
      }).success,
    ).toBe(true);
    expect(
      saveBoardInputSchema.safeParse({
        wordIds: IDS,
        placements,
        crosswordId: null,
        origin: "otro",
      }).success,
    ).toBe(false);
    expect(
      saveBoardInputSchema.safeParse({
        wordIds: IDS,
        placements: [{ wordIndex: 0, orientation: "diagonal", row: 0, column: 0 }],
        crosswordId: null,
        origin: "generated",
      }).success,
    ).toBe(false);
  });
});
