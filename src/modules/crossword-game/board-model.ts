import type { CrosswordPuzzle, PuzzleEntry } from "../../schemas/crossword";
import type { Orientation } from "./types";

export interface BoardCell {
  key: string;
  row: number;
  column: number;
  solution: string;
  number: number | null;
  /** id de la entrada horizontal que pasa por la casilla */
  across: string | null;
  /** id de la entrada vertical que pasa por la casilla */
  down: string | null;
}

export interface BoardModel {
  width: number;
  height: number;
  cells: Map<string, BoardCell>;
  /** Horizontales primero, luego verticales, cada grupo por número. */
  entries: PuzzleEntry[];
  entryById: Map<string, PuzzleEntry>;
  entryCells: Map<string, string[]>;
}

export const cellKey = (row: number, column: number): string => `${row},${column}`;

function compareEntries(a: PuzzleEntry, b: PuzzleEntry): number {
  if (a.orientation !== b.orientation) return a.orientation === "across" ? -1 : 1;
  return a.number - b.number;
}

export function buildBoardModel(puzzle: CrosswordPuzzle): BoardModel {
  const grid = puzzle.rows.map((row) => [...row]);
  const cells = new Map<string, BoardCell>();
  const entryCells = new Map<string, string[]>();
  const entries = [...puzzle.entries].sort(compareEntries);

  for (const entry of entries) {
    const keys: string[] = [];
    for (let i = 0; i < entry.length; i++) {
      const row = entry.row + (entry.orientation === "down" ? i : 0);
      const column = entry.column + (entry.orientation === "across" ? i : 0);
      const key = cellKey(row, column);
      keys.push(key);

      let cell = cells.get(key);
      if (!cell) {
        cell = {
          key,
          row,
          column,
          solution: grid[row]?.[column] ?? "",
          number: null,
          across: null,
          down: null,
        };
        cells.set(key, cell);
      }
      if (entry.orientation === "across") cell.across = entry.id;
      else cell.down = entry.id;
      if (i === 0) cell.number = entry.number;
    }
    entryCells.set(entry.id, keys);
  }

  return {
    width: puzzle.width,
    height: puzzle.height,
    cells,
    entries,
    entryById: new Map(entries.map((entry) => [entry.id, entry])),
    entryCells,
  };
}

export function entryIdAt(cell: BoardCell, orientation: Orientation): string | null {
  return orientation === "across" ? cell.across : cell.down;
}

export function isEntryCorrect(
  model: BoardModel,
  letters: Record<string, string>,
  entryId: string,
): boolean {
  const keys = model.entryCells.get(entryId);
  if (!keys) return false;
  return keys.every((key) => {
    const solution = model.cells.get(key)?.solution;
    return solution !== undefined && solution !== "" && letters[key] === solution;
  });
}

/** Respuesta de una entrada, leída de las soluciones del tablero. */
export function entryAnswer(model: BoardModel, entryId: string): string {
  return (model.entryCells.get(entryId) ?? [])
    .map((key) => model.cells.get(key)?.solution ?? "")
    .join("");
}
