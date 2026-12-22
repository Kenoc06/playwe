import { validateBoard } from "./board";
import type { CrosswordBoard, CrosswordEntry, Orientation } from "./types";

export interface PlacementInput {
  /** Posición de la palabra en la lista de palabras del crucigrama. */
  wordIndex: number;
  orientation: Orientation;
  row: number;
  column: number;
}

export const MAX_BOARD_SIZE = 20;

/**
 * Construye un tablero a partir de las posiciones elegidas (por el generador o a mano).
 * Mueve todo para que empiece en la fila 0 y columna 0, numera las pistas y valida el resultado.
 * Si hay problemas, el tablero se devuelve igualmente para poder verlo, pero no se debe guardar.
 */
export function buildBoardFromPlacements(
  words: string[],
  placements: PlacementInput[],
): { board: CrosswordBoard; problems: string[] } {
  const problems: string[] = [];

  const seen = new Set<number>();
  for (const p of placements) {
    if (!Number.isInteger(p.wordIndex) || p.wordIndex < 0 || p.wordIndex >= words.length) {
      problems.push("Hay una posición que no corresponde a ninguna palabra.");
    } else if (seen.has(p.wordIndex)) {
      problems.push(`La palabra ${words[p.wordIndex]} está colocada dos veces.`);
    }
    seen.add(p.wordIndex);
  }
  const valid = placements.filter((p) => p.wordIndex >= 0 && p.wordIndex < words.length);
  words.forEach((word, index) => {
    if (!seen.has(index)) problems.push(`Falta colocar la palabra ${word}.`);
  });

  const cellsOf = (p: PlacementInput) =>
    [...words[p.wordIndex]].map((letter, i) => ({
      letter,
      row: p.row + (p.orientation === "down" ? i : 0),
      column: p.column + (p.orientation === "across" ? i : 0),
    }));

  const all = valid.flatMap(cellsOf);
  const minRow = all.length ? Math.min(...all.map((c) => c.row)) : 0;
  const minColumn = all.length ? Math.min(...all.map((c) => c.column)) : 0;
  const height = all.length ? Math.max(...all.map((c) => c.row)) - minRow + 1 : 1;
  const width = all.length ? Math.max(...all.map((c) => c.column)) - minColumn + 1 : 1;

  if (width > MAX_BOARD_SIZE || height > MAX_BOARD_SIZE) {
    problems.push(
      `El tablero mide ${width}x${height} y el máximo es ${MAX_BOARD_SIZE}x${MAX_BOARD_SIZE}.`,
    );
  }

  const grid = Array.from({ length: Math.min(height, 60) }, () =>
    Array.from({ length: Math.min(width, 60) }, () => "#"),
  );
  const owners = new Map<string, number>();
  let conflicts = false;
  for (const p of valid) {
    for (const cell of cellsOf(p)) {
      const r = cell.row - minRow;
      const c = cell.column - minColumn;
      if (r >= grid.length || c >= grid[0].length) continue;
      if (grid[r][c] !== "#" && grid[r][c] !== cell.letter) {
        conflicts = true;
        problems.push(
          `Las letras ${grid[r][c]} y ${cell.letter} chocan en la fila ${r + 1}, columna ${c + 1}.`,
        );
      } else {
        grid[r][c] = cell.letter;
      }
      owners.set(`${r},${c}`, (owners.get(`${r},${c}`) ?? 0) + 1);
    }
  }

  const starts = new Map<string, number>();
  let counter = 0;
  const startKeys = new Set(valid.map((p) => `${p.row - minRow},${p.column - minColumn}`));
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[0].length; c++) {
      if (startKeys.has(`${r},${c}`)) {
        counter += 1;
        starts.set(`${r},${c}`, counter);
      }
    }
  }

  const entries: CrosswordEntry[] = valid.map((p) => ({
    wordIndex: p.wordIndex,
    word: words[p.wordIndex],
    orientation: p.orientation,
    row: p.row - minRow,
    column: p.column - minColumn,
    length: words[p.wordIndex].length,
    number: starts.get(`${p.row - minRow},${p.column - minColumn}`) ?? 0,
  }));

  const board: CrosswordBoard = {
    width: grid[0]?.length ?? 1,
    height: grid.length,
    rows: grid.map((row) => row.join("")),
    entries,
    intersections: [...owners.values()].filter((count) => count > 1).length,
  };

  if (problems.length === 0 && !conflicts) problems.push(...validateBoard(board));
  return { board, problems };
}
