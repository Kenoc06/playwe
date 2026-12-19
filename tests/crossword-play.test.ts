import { describe, expect, it } from "vitest";
import { generateCrossword } from "../src/modules/crossword-game";
import { buildBoardModel } from "../src/modules/crossword-game/board-model";
import type { BoardModel } from "../src/modules/crossword-game/board-model";
import {
  createInitialState,
  currentEntry,
  lockedCells,
  reduceGame,
} from "../src/modules/crossword-game/game";
import type { GameState } from "../src/modules/crossword-game/game";
import {
  elapsedMs,
  emptyProgress,
  normalizeLetter,
  parseProgress,
  serializeProgress,
} from "../src/modules/crossword-game/progress";
import { crosswordPuzzleSchema } from "../src/schemas/crossword";
import type { CrosswordPuzzle } from "../src/schemas/crossword";

const NOW = 1_000_000;

function makePuzzle(): CrosswordPuzzle {
  const result = generateCrossword(["CASA", "SALA", "MESA", "ARENA", "LUNA", "SOL"]);
  if (!result.ok) throw new Error(result.problems.join(" "));
  const { board } = result;
  return crosswordPuzzleSchema.parse({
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
      clue: `Pista ${entry.word}`,
      reference: "Ref 1:1",
    })),
  });
}

function entryOf(model: BoardModel, state: GameState) {
  const entry = currentEntry(model, state.cursor);
  if (!entry) throw new Error("El cursor no está sobre una palabra");
  return entry;
}

/** Escribe la solución de una palabra, casilla por casilla. */
function solveEntry(model: BoardModel, state: GameState, entryId: string, now: number): GameState {
  const entry = model.entryById.get(entryId);
  if (!entry) throw new Error(`No existe la entrada ${entryId}`);
  let current = state;
  for (const key of model.entryCells.get(entryId) ?? []) {
    const cell = model.cells.get(key);
    if (!cell || current.progress.letters[key] === cell.solution) continue;
    current = reduceGame(
      model,
      {
        ...current,
        cursor: { row: cell.row, column: cell.column, orientation: entry.orientation },
      },
      { type: "letter", letter: cell.solution, now },
    );
  }
  return current;
}

describe("modelo del tablero", () => {
  const puzzle = makePuzzle();
  const model = buildBoardModel(puzzle);

  it("crea una casilla por cada letra del tablero", () => {
    const letters = [...puzzle.rows.join("")].filter((ch) => ch !== "#").length;
    expect(model.cells.size).toBe(letters);
  });

  it("coloca el número de cada pista en su casilla de inicio", () => {
    for (const entry of model.entries) {
      const first = model.entryCells.get(entry.id)?.[0] ?? "";
      expect(model.cells.get(first)?.number).toBe(entry.number);
    }
  });

  it("rechaza filas que no coinciden con las dimensiones", () => {
    const result = crosswordPuzzleSchema.safeParse({ ...puzzle, rows: ["AB"] });
    expect(result.success).toBe(false);
  });
});

describe("juego", () => {
  const puzzle = makePuzzle();
  const model = buildBoardModel(puzzle);
  const start = () => createInitialState(model, emptyProgress());

  it("empieza en la primera palabra y mueve con flechas", () => {
    const state = start();
    const moved = reduceGame(model, state, { type: "move", direction: "right" });
    expect(moved.cursor.row).toBe(state.cursor.row);
    expect(moved.cursor.column).toBe(state.cursor.column + 1);
  });

  it("alterna la dirección en una casilla compartida", () => {
    const shared = [...model.cells.values()].find((cell) => cell.across && cell.down);
    if (!shared) throw new Error("No hay casillas compartidas");
    const first = reduceGame(model, start(), {
      type: "select-cell",
      row: shared.row,
      column: shared.column,
    });
    const second = reduceGame(model, first, {
      type: "select-cell",
      row: shared.row,
      column: shared.column,
    });
    expect(second.cursor.orientation).not.toBe(first.cursor.orientation);
  });

  it("una palabra incorrecta queda editable", () => {
    let state = start();
    const entry = entryOf(model, state);
    for (let i = 0; i < entry.length; i++) {
      state = reduceGame(model, state, { type: "letter", letter: "z", now: NOW });
    }
    expect(Object.keys(state.progress.letters)).toHaveLength(entry.length);
    expect(state.progress.completedEntryIds).toEqual([]);
    expect(state.progress.startedAt).toBe(NOW);
    expect(lockedCells(model, state.progress.completedEntryIds).size).toBe(0);
  });

  it("borra la letra anterior con Backspace", () => {
    let state = reduceGame(model, start(), { type: "letter", letter: "a", now: NOW });
    state = reduceGame(model, state, { type: "backspace" });
    expect(Object.keys(state.progress.letters)).toHaveLength(0);
  });

  it("completa una palabra correcta, la bloquea y pasa a la siguiente", () => {
    const first = entryOf(model, start());
    const state = solveEntry(model, start(), first.id, NOW);
    expect(state.progress.completedEntryIds).toContain(first.id);
    expect(state.justCompleted).toContain(first.id);
    expect(currentEntry(model, state.cursor)?.id).not.toBe(first.id);

    const locked = lockedCells(model, state.progress.completedEntryIds);
    const firstKey = model.entryCells.get(first.id)?.[0] ?? "";
    expect(locked.has(firstKey)).toBe(true);

    const before = state.progress.letters;
    const cell = model.cells.get(firstKey);
    if (!cell) throw new Error("Falta la casilla");
    const attempt = reduceGame(
      model,
      { ...state, cursor: { row: cell.row, column: cell.column, orientation: first.orientation } },
      { type: "letter", letter: "z", now: NOW + 1 },
    );
    expect(attempt.progress.letters).toEqual(before);
  });

  it("termina el crucigrama y congela el tiempo", () => {
    let state = start();
    model.entries.forEach((entry, index) => {
      state = solveEntry(model, state, entry.id, NOW + index * 1000);
    });
    expect(state.progress.completedEntryIds).toHaveLength(model.entries.length);
    expect(state.progress.finishedAt).not.toBeNull();

    const after = reduceGame(model, state, { type: "letter", letter: "z", now: NOW + 99_000 });
    expect(after.progress).toEqual(state.progress);
  });
});

describe("guardado local", () => {
  const puzzle = makePuzzle();
  const model = buildBoardModel(puzzle);

  it("devuelve un estado vacío si no hay datos o son inválidos", () => {
    expect(parseProgress(null, model)).toEqual(emptyProgress());
    expect(parseProgress("no es json", model)).toEqual(emptyProgress());
    expect(parseProgress(JSON.stringify({ version: 99 }), model)).toEqual(emptyProgress());
  });

  it("conserva el progreso al guardar y leer", () => {
    const first = model.entries[0];
    const state = solveEntry(model, createInitialState(model, emptyProgress()), first.id, NOW);
    const restored = parseProgress(serializeProgress(state.progress), model);
    expect(restored).toEqual(state.progress);
  });

  it("descarta casillas, letras y palabras completadas que no son válidas", () => {
    const raw = JSON.stringify({
      version: 1,
      letters: { "99,99": "A", "0,0": "a" },
      completedEntryIds: ["across-1"],
      startedAt: 5,
      finishedAt: 10,
    });
    const restored = parseProgress(raw, model);
    expect(restored.letters).toEqual({});
    expect(restored.completedEntryIds).toEqual([]);
    expect(restored.finishedAt).toBeNull();
  });
});

describe("tiempo y letras", () => {
  it("calcula el tiempo transcurrido", () => {
    expect(elapsedMs(emptyProgress(), 5000)).toBe(0);
    const running = { ...emptyProgress(), startedAt: 1000 };
    expect(elapsedMs(running, 4000)).toBe(3000);
    const done = { ...running, finishedAt: 2500 };
    expect(elapsedMs(done, 99_000)).toBe(1500);
  });

  it("normaliza las teclas", () => {
    expect(normalizeLetter("ñ")).toBe("Ñ");
    expect(normalizeLetter("á")).toBe("A");
    expect(normalizeLetter("a")).toBe("A");
    expect(normalizeLetter("1")).toBeNull();
    expect(normalizeLetter("ab")).toBeNull();
    expect(normalizeLetter(" ")).toBeNull();
  });
});
