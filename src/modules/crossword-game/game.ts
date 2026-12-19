import type { PuzzleEntry } from "../../schemas/crossword";
import { cellKey, entryIdAt, isEntryCorrect } from "./board-model";
import type { BoardModel } from "./board-model";
import { normalizeLetter } from "./progress";
import type { CrosswordProgress } from "./progress";
import type { Orientation } from "./types";

export type Direction = "up" | "down" | "left" | "right";

export interface Cursor {
  row: number;
  column: number;
  orientation: Orientation;
}

export interface GameState {
  progress: CrosswordProgress;
  cursor: Cursor;
  /** Entradas completadas por la última acción (sirve para animar). */
  justCompleted: string[];
}

export type GameAction =
  | { type: "select-cell"; row: number; column: number }
  | { type: "select-entry"; entryId: string }
  | { type: "toggle-orientation" }
  | { type: "move"; direction: Direction }
  | { type: "jump"; step: 1 | -1 }
  | { type: "letter"; letter: string; now: number }
  | { type: "backspace" };

const STEPS: Record<Direction, readonly [number, number]> = {
  up: [-1, 0],
  down: [1, 0],
  left: [0, -1],
  right: [0, 1],
};

const otherOrientation = (orientation: Orientation): Orientation =>
  orientation === "across" ? "down" : "across";

export function lockedCells(model: BoardModel, completedEntryIds: readonly string[]): Set<string> {
  const locked = new Set<string>();
  for (const id of completedEntryIds) {
    for (const key of model.entryCells.get(id) ?? []) locked.add(key);
  }
  return locked;
}

export function currentEntry(model: BoardModel, cursor: Cursor): PuzzleEntry | null {
  const cell = model.cells.get(cellKey(cursor.row, cursor.column));
  if (!cell) return null;
  const id = entryIdAt(cell, cursor.orientation);
  return id ? (model.entryById.get(id) ?? null) : null;
}

function cursorAt(
  model: BoardModel,
  key: string,
  orientation: Orientation,
  fallback: Cursor,
): Cursor {
  const cell = model.cells.get(key);
  return cell ? { row: cell.row, column: cell.column, orientation } : fallback;
}

function cursorForEntry(
  model: BoardModel,
  letters: Record<string, string>,
  entryId: string,
  fallback: Cursor,
): Cursor {
  const entry = model.entryById.get(entryId);
  const keys = model.entryCells.get(entryId);
  if (!entry || !keys || keys.length === 0) return fallback;
  const target = keys.find((key) => !letters[key]) ?? keys[0];
  return cursorAt(model, target, entry.orientation, fallback);
}

function nextPendingEntry(
  model: BoardModel,
  completedIds: readonly string[],
  fromEntryId: string,
  step: 1 | -1,
): string | null {
  const { entries } = model;
  const start = entries.findIndex((entry) => entry.id === fromEntryId);
  for (let n = 1; n <= entries.length; n++) {
    const index = (((start + step * n) % entries.length) + entries.length) % entries.length;
    const entry = entries[index];
    if (entry.id !== fromEntryId && !completedIds.includes(entry.id)) return entry.id;
  }
  return null;
}

export function createInitialState(model: BoardModel, progress: CrosswordProgress): GameState {
  const fallback: Cursor = { row: 0, column: 0, orientation: "across" };
  const first =
    model.entries.find((entry) => !progress.completedEntryIds.includes(entry.id)) ??
    model.entries[0];
  const cursor = first ? cursorForEntry(model, progress.letters, first.id, fallback) : fallback;
  return { progress, cursor, justCompleted: [] };
}

function toggleOrientation(model: BoardModel, cursor: Cursor): Cursor {
  const cell = model.cells.get(cellKey(cursor.row, cursor.column));
  if (!cell || !cell.across || !cell.down) return cursor;
  return { ...cursor, orientation: otherOrientation(cursor.orientation) };
}

function selectCell(model: BoardModel, cursor: Cursor, row: number, column: number): Cursor {
  const cell = model.cells.get(cellKey(row, column));
  if (!cell) return cursor;
  if (cursor.row === row && cursor.column === column) return toggleOrientation(model, cursor);
  const orientation = entryIdAt(cell, cursor.orientation)
    ? cursor.orientation
    : otherOrientation(cursor.orientation);
  return { row, column, orientation };
}

function moveCursor(model: BoardModel, cursor: Cursor, direction: Direction): Cursor {
  const [dr, dc] = STEPS[direction];
  const preferred: Orientation = dr === 0 ? "across" : "down";
  let row = cursor.row + dr;
  let column = cursor.column + dc;
  while (row >= 0 && column >= 0 && row < model.height && column < model.width) {
    const cell = model.cells.get(cellKey(row, column));
    if (cell) {
      const orientation = entryIdAt(cell, preferred) ? preferred : otherOrientation(preferred);
      return { row, column, orientation };
    }
    row += dr;
    column += dc;
  }
  return cursor;
}

function typeLetter(
  model: BoardModel,
  state: GameState,
  rawLetter: string,
  now: number,
): GameState {
  const idle: GameState = { ...state, justCompleted: [] };
  const letter = normalizeLetter(rawLetter);
  const { progress, cursor } = state;
  if (letter === null || progress.finishedAt !== null) return idle;

  const entry = currentEntry(model, cursor);
  const keys = entry ? model.entryCells.get(entry.id) : undefined;
  if (!entry || !keys) return idle;

  const locked = lockedCells(model, progress.completedEntryIds);
  const start = keys.indexOf(cellKey(cursor.row, cursor.column));
  const targetIndex = keys.findIndex((key, index) => index >= start && !locked.has(key));
  if (targetIndex === -1) return idle;

  const targetKey = keys[targetIndex];
  const letters = { ...progress.letters, [targetKey]: letter };

  const completed = [...progress.completedEntryIds];
  const justCompleted: string[] = [];
  const target = model.cells.get(targetKey);
  for (const id of [target?.across, target?.down]) {
    if (id && !completed.includes(id) && isEntryCorrect(model, letters, id)) {
      completed.push(id);
      justCompleted.push(id);
    }
  }

  const finished = completed.length === model.entries.length;
  const nextProgress: CrosswordProgress = {
    ...progress,
    letters,
    completedEntryIds: completed,
    startedAt: progress.startedAt ?? now,
    finishedAt: finished ? now : null,
  };

  const nextIndex = keys.findIndex((key, index) => index > targetIndex && !locked.has(key));
  let nextCursor = cursorAt(
    model,
    keys[nextIndex === -1 ? targetIndex : nextIndex],
    cursor.orientation,
    cursor,
  );
  if (justCompleted.includes(entry.id) && !finished) {
    const nextId = nextPendingEntry(model, completed, entry.id, 1);
    if (nextId) nextCursor = cursorForEntry(model, letters, nextId, nextCursor);
  }

  return { progress: nextProgress, cursor: nextCursor, justCompleted };
}

function backspace(model: BoardModel, state: GameState): GameState {
  const idle: GameState = { ...state, justCompleted: [] };
  const { progress, cursor } = state;
  if (progress.finishedAt !== null) return idle;

  const entry = currentEntry(model, cursor);
  const keys = entry ? model.entryCells.get(entry.id) : undefined;
  if (!entry || !keys) return idle;

  const locked = lockedCells(model, progress.completedEntryIds);
  const key = cellKey(cursor.row, cursor.column);
  const letters = { ...progress.letters };

  if (letters[key] && !locked.has(key)) {
    delete letters[key];
    return { ...idle, progress: { ...progress, letters } };
  }

  let previous = -1;
  for (let i = keys.indexOf(key) - 1; i >= 0; i--) {
    if (!locked.has(keys[i])) {
      previous = i;
      break;
    }
  }
  if (previous === -1) return idle;

  const previousKey = keys[previous];
  delete letters[previousKey];
  return {
    progress: { ...progress, letters },
    cursor: cursorAt(model, previousKey, cursor.orientation, cursor),
    justCompleted: [],
  };
}

export function reduceGame(model: BoardModel, state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "select-cell":
      return {
        ...state,
        cursor: selectCell(model, state.cursor, action.row, action.column),
        justCompleted: [],
      };
    case "select-entry":
      return {
        ...state,
        cursor: cursorForEntry(model, state.progress.letters, action.entryId, state.cursor),
        justCompleted: [],
      };
    case "toggle-orientation":
      return { ...state, cursor: toggleOrientation(model, state.cursor), justCompleted: [] };
    case "move":
      return {
        ...state,
        cursor: moveCursor(model, state.cursor, action.direction),
        justCompleted: [],
      };
    case "jump": {
      const entry = currentEntry(model, state.cursor);
      const id = nextPendingEntry(
        model,
        state.progress.completedEntryIds,
        entry?.id ?? "",
        action.step,
      );
      return {
        ...state,
        cursor: id ? cursorForEntry(model, state.progress.letters, id, state.cursor) : state.cursor,
        justCompleted: [],
      };
    }
    case "letter":
      return typeLetter(model, state, action.letter, action.now);
    case "backspace":
      return backspace(model, state);
  }
}
