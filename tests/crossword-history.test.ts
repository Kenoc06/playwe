import { describe, expect, it } from "vitest";
import { generateCrossword } from "../src/modules/crossword-game";
import { buildBoardModel, entryAnswer } from "../src/modules/crossword-game/board-model";
import {
  emptyProgress,
  serializeProgress,
  summarizeProgress,
} from "../src/modules/crossword-game/progress";
import { crosswordDatesSchema, crosswordPuzzleSchema } from "../src/schemas/crossword";

describe("entryAnswer", () => {
  it("devuelve la palabra de cada entrada", () => {
    const result = generateCrossword(["CASA", "SALA", "MESA", "ARENA", "LUNA", "SOL"]);
    if (!result.ok) throw new Error(result.problems.join(" "));
    const { board } = result;

    const puzzle = crosswordPuzzleSchema.parse({
      id: "test",
      challengeDate: "2026-12-19",
      width: board.width,
      height: board.height,
      rows: board.rows,
      entries: board.entries.map((entry) => ({
        id: `${entry.orientation}-${entry.number}`,
        number: entry.number,
        orientation: entry.orientation,
        row: entry.row,
        column: entry.column,
        length: entry.length,
        clue: "Pista",
        reference: "Ref 1:1",
      })),
    });
    const model = buildBoardModel(puzzle);

    for (const entry of board.entries) {
      expect(entryAnswer(model, `${entry.orientation}-${entry.number}`)).toBe(entry.word);
    }
    expect(entryAnswer(model, "no-existe")).toBe("");
  });
});

describe("summarizeProgress", () => {
  it("es nuevo si no hay datos o están dañados", () => {
    expect(summarizeProgress(null)).toBe("new");
    expect(summarizeProgress("no es json")).toBe("new");
    expect(summarizeProgress(JSON.stringify({ version: 99 }))).toBe("new");
    expect(summarizeProgress(serializeProgress(emptyProgress()))).toBe("new");
  });

  it("está en curso si ya se empezó", () => {
    const started = { ...emptyProgress(), startedAt: 1000, letters: { "0,0": "A" } };
    expect(summarizeProgress(serializeProgress(started))).toBe("started");
  });

  it("está completado si tiene hora de finalización", () => {
    const done = { ...emptyProgress(), startedAt: 1000, finishedAt: 5000 };
    expect(summarizeProgress(serializeProgress(done))).toBe("done");
  });
});

describe("crosswordDatesSchema", () => {
  it("convierte las filas en una lista de fechas", () => {
    const parsed = crosswordDatesSchema.parse([
      { challenge_date: "2026-12-19" },
      { challenge_date: "2026-12-18" },
    ]);
    expect(parsed).toEqual(["2026-12-19", "2026-12-18"]);
  });

  it("rechaza fechas con formato incorrecto", () => {
    expect(crosswordDatesSchema.safeParse([{ challenge_date: "19/12/2026" }]).success).toBe(false);
  });
});
