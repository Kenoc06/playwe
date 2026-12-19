import type {
  CrosswordBoard,
  CrosswordEntry,
  GenerateOptions,
  GenerateResult,
  Orientation,
} from "./types";
import { validateWordList } from "./words";

interface Cell {
  letter: string;
  across: boolean;
  down: boolean;
}

interface Placement {
  wordIndex: number;
  orientation: Orientation;
  row: number;
  column: number;
  crossings: number;
}

interface Solution {
  placements: Placement[];
  intersections: number;
  score: number;
}

interface Scored {
  placement: Placement;
  score: number;
}

const DEFAULTS = {
  seed: 1,
  timeBudgetMs: 2000,
  maxAttempts: 80,
  maxNodesPerAttempt: 1500,
  maxSize: 15,
};

const BRANCHING = 8;

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], rng: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const temp = result[i];
    result[i] = result[j];
    result[j] = temp;
  }
  return result;
}

const cellKey = (row: number, column: number): string => `${row},${column}`;

/** Devuelve el número de cruces si la colocación es válida, o null si no lo es. */
function evaluatePlacement(
  cells: Map<string, Cell>,
  word: string,
  orientation: Orientation,
  row: number,
  column: number,
): number | null {
  const dr = orientation === "down" ? 1 : 0;
  const dc = orientation === "across" ? 1 : 0;

  if (cells.has(cellKey(row - dr, column - dc))) return null;
  if (cells.has(cellKey(row + dr * word.length, column + dc * word.length))) return null;

  let crossings = 0;
  for (let i = 0; i < word.length; i++) {
    const r = row + dr * i;
    const c = column + dc * i;
    const cell = cells.get(cellKey(r, c));
    if (cell) {
      if (cell.letter !== word.charAt(i)) return null;
      if (orientation === "across" ? cell.across : cell.down) return null;
      crossings += 1;
    } else if (cells.has(cellKey(r + dc, c + dr)) || cells.has(cellKey(r - dc, c - dr))) {
      return null;
    }
  }
  return crossings;
}

function applyPlacement(cells: Map<string, Cell>, word: string, placement: Placement): Set<string> {
  const created = new Set<string>();
  const dr = placement.orientation === "down" ? 1 : 0;
  const dc = placement.orientation === "across" ? 1 : 0;
  for (let i = 0; i < word.length; i++) {
    const key = cellKey(placement.row + dr * i, placement.column + dc * i);
    const cell = cells.get(key);
    if (cell) {
      if (placement.orientation === "across") cell.across = true;
      else cell.down = true;
    } else {
      cells.set(key, {
        letter: word.charAt(i),
        across: placement.orientation === "across",
        down: placement.orientation === "down",
      });
      created.add(key);
    }
  }
  return created;
}

function undoPlacement(
  cells: Map<string, Cell>,
  word: string,
  placement: Placement,
  created: Set<string>,
): void {
  const dr = placement.orientation === "down" ? 1 : 0;
  const dc = placement.orientation === "across" ? 1 : 0;
  for (let i = 0; i < word.length; i++) {
    const key = cellKey(placement.row + dr * i, placement.column + dc * i);
    if (created.has(key)) {
      cells.delete(key);
      continue;
    }
    const cell = cells.get(key);
    if (!cell) continue;
    if (placement.orientation === "across") cell.across = false;
    else cell.down = false;
  }
}

function boundsOf(words: string[], placements: Placement[]) {
  let minRow = Infinity;
  let maxRow = -Infinity;
  let minColumn = Infinity;
  let maxColumn = -Infinity;
  for (const p of placements) {
    const length = words[p.wordIndex].length;
    const endRow = p.row + (p.orientation === "down" ? length - 1 : 0);
    const endColumn = p.column + (p.orientation === "across" ? length - 1 : 0);
    minRow = Math.min(minRow, p.row);
    maxRow = Math.max(maxRow, endRow);
    minColumn = Math.min(minColumn, p.column);
    maxColumn = Math.max(maxColumn, endColumn);
  }
  return {
    minRow,
    minColumn,
    width: maxColumn - minColumn + 1,
    height: maxRow - minRow + 1,
  };
}

function scoreSolution(words: string[], placed: Placement[]): Solution {
  const { width, height } = boundsOf(words, placed);
  const intersections = placed.reduce((sum, p) => sum + p.crossings, 0);
  return {
    placements: placed.map((p) => ({ ...p })),
    intersections,
    score: intersections * 1000 - width * height - Math.abs(width - height) * 3,
  };
}

function runAttempt(
  words: string[],
  startIndex: number,
  startOrientation: Orientation,
  rng: () => number,
  config: typeof DEFAULTS,
  deadline: number,
): Solution | null {
  const count = words.length;
  const maxPerOrientation = Math.ceil(count / 2);
  const cells = new Map<string, Cell>();
  const placed: Placement[] = [];
  const used: boolean[] = words.map(() => false);
  const counts: Record<Orientation, number> = { across: 0, down: 0 };
  const state: { best: Solution | null; nodes: number } = { best: null, nodes: 0 };

  const first: Placement = {
    wordIndex: startIndex,
    orientation: startOrientation,
    row: 0,
    column: 0,
    crossings: 0,
  };
  applyPlacement(cells, words[startIndex], first);
  placed.push(first);
  used[startIndex] = true;
  counts[startOrientation] += 1;

  const candidates = (): Placement[] => {
    const current = boundsOf(words, placed);
    const currentArea = current.width * current.height;
    const seen = new Set<string>();
    const scored: Scored[] = [];

    for (let w = 0; w < count; w++) {
      if (used[w]) continue;
      const word = words[w];
      for (const anchor of placed) {
        const orientation: Orientation = anchor.orientation === "across" ? "down" : "across";
        if (counts[orientation] >= maxPerOrientation) continue;
        const anchorWord = words[anchor.wordIndex];
        for (let j = 0; j < anchorWord.length; j++) {
          for (let i = 0; i < word.length; i++) {
            if (anchorWord.charAt(j) !== word.charAt(i)) continue;
            const row = anchor.orientation === "across" ? anchor.row - i : anchor.row + j;
            const column = anchor.orientation === "across" ? anchor.column + j : anchor.column - i;
            const id = `${w}:${orientation}:${row}:${column}`;
            if (seen.has(id)) continue;
            seen.add(id);

            const crossings = evaluatePlacement(cells, word, orientation, row, column);
            if (crossings === null) continue;

            const placement: Placement = { wordIndex: w, orientation, row, column, crossings };
            const next = boundsOf(words, [...placed, placement]);
            if (next.width > config.maxSize || next.height > config.maxSize) continue;

            scored.push({
              placement,
              score: crossings * 10 - (next.width * next.height - currentArea) * 0.2 + rng() * 2,
            });
          }
        }
      }
    }

    scored.sort((a, b) => b.score - a.score);
    const picked: Scored[] = [];
    const covered = new Set<number>();
    for (const item of scored) {
      if (!covered.has(item.placement.wordIndex)) {
        covered.add(item.placement.wordIndex);
        picked.push(item);
      }
    }
    for (const item of scored) {
      if (picked.length >= BRANCHING) break;
      if (!picked.includes(item)) picked.push(item);
    }
    picked.sort((a, b) => b.score - a.score);
    return picked.map((item) => item.placement);
  };

  const visit = (): void => {
    if (placed.length === count) {
      const solution = scoreSolution(words, placed);
      if (state.best === null || solution.score > state.best.score) state.best = solution;
      return;
    }
    if (state.nodes >= config.maxNodesPerAttempt || Date.now() > deadline) return;
    state.nodes += 1;

    for (const candidate of candidates()) {
      const word = words[candidate.wordIndex];
      const created = applyPlacement(cells, word, candidate);
      placed.push(candidate);
      used[candidate.wordIndex] = true;
      counts[candidate.orientation] += 1;

      visit();

      counts[candidate.orientation] -= 1;
      used[candidate.wordIndex] = false;
      placed.pop();
      undoPlacement(cells, word, candidate, created);
    }
  };

  visit();
  return state.best;
}

function buildBoard(words: string[], solution: Solution): CrosswordBoard {
  const { minRow, minColumn, width, height } = boundsOf(words, solution.placements);
  const grid: string[][] = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => "#"),
  );

  const entries: CrosswordEntry[] = solution.placements.map((p) => {
    const word = words[p.wordIndex];
    const row = p.row - minRow;
    const column = p.column - minColumn;
    for (let i = 0; i < word.length; i++) {
      const r = row + (p.orientation === "down" ? i : 0);
      const c = column + (p.orientation === "across" ? i : 0);
      grid[r][c] = word.charAt(i);
    }
    return {
      wordIndex: p.wordIndex,
      word,
      orientation: p.orientation,
      row,
      column,
      length: word.length,
      number: 0,
    };
  });

  const numbers = new Map<string, number>();
  let counter = 0;
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      if (entries.some((e) => e.row === r && e.column === c)) {
        counter += 1;
        numbers.set(cellKey(r, c), counter);
      }
    }
  }
  for (const entry of entries) {
    entry.number = numbers.get(cellKey(entry.row, entry.column)) ?? 0;
  }
  entries.sort((a, b) =>
    a.orientation === b.orientation ? a.number - b.number : a.orientation === "across" ? -1 : 1,
  );

  return {
    width,
    height,
    rows: grid.map((row) => row.join("")),
    entries,
    intersections: solution.intersections,
  };
}

function sharesLetter(a: string, b: string): boolean {
  return [...a].some((letter) => b.includes(letter));
}

function groupsByLetters(words: string[]): number[][] {
  const seen = new Set<number>();
  const groups: number[][] = [];
  for (let start = 0; start < words.length; start++) {
    if (seen.has(start)) continue;
    seen.add(start);
    const queue = [start];
    for (let head = 0; head < queue.length; head++) {
      const current = queue[head];
      for (let other = 0; other < words.length; other++) {
        if (!seen.has(other) && sharesLetter(words[current], words[other])) {
          seen.add(other);
          queue.push(other);
        }
      }
    }
    groups.push(queue);
  }
  return groups;
}

function diagnose(words: string[], attempts: number) {
  const problems: string[] = [];
  const problematic = new Set<string>();
  const groups = groupsByLetters(words).sort((a, b) => b.length - a.length);

  if (groups.length > 1) {
    for (const group of groups.slice(1)) {
      const names = group.map((index) => words[index]);
      names.forEach((name) => problematic.add(name));
      problems.push(
        names.length === 1
          ? `"${names[0]}" no comparte ninguna letra con las demás palabras.`
          : `Las palabras ${names.join(", ")} no comparten letras con el resto del conjunto.`,
      );
    }
  } else {
    const ranked = words
      .map((word, index) => ({
        word,
        links: words.filter((other, j) => j !== index && sharesLetter(word, other)).length,
      }))
      .sort((a, b) => a.links - b.links)
      .slice(0, 3);
    ranked.forEach((item) => problematic.add(item.word));
    problems.push(
      `Se probaron ${attempts} combinaciones y ninguna logró un tablero conectado con ${
        words.length === 6 ? "3 horizontales y 3 verticales" : "4 y 3 palabras por dirección"
      }.`,
    );
    problems.push(
      `Palabras con menos letras compartidas: ${ranked
        .map((item) => `${item.word} (${item.links})`)
        .join(", ")}.`,
    );
  }

  problems.push(
    "Recomendación: sustituya o añada palabras que compartan letras frecuentes (A, E, O, S, R, N) con las demás.",
  );
  return { problems, problematicWords: [...problematic] };
}

/** Genera un tablero a partir de 6 o 7 palabras ya normalizadas. */
export function generateCrossword(words: string[], options: GenerateOptions = {}): GenerateResult {
  const config = { ...DEFAULTS, ...options };
  const validation = validateWordList(words);
  if (validation.problems.length > 0) {
    return { ok: false, ...validation };
  }

  const rng = createRng(config.seed);
  const deadline = Date.now() + config.timeBudgetMs;
  const orientations: Orientation[] = ["across", "down"];
  const starts = shuffle(
    words.flatMap((_, index) => orientations.map((orientation) => ({ index, orientation }))),
    rng,
  );

  let best: Solution | null = null;
  let attempts = 0;
  while (attempts < config.maxAttempts && Date.now() <= deadline) {
    const start = starts[attempts % starts.length];
    const result = runAttempt(words, start.index, start.orientation, rng, config, deadline);
    attempts += 1;
    if (result && (best === null || result.score > best.score)) best = result;
  }

  if (best === null) {
    return { ok: false, ...diagnose(words, attempts) };
  }
  return { ok: true, board: buildBoard(words, best), attempts };
}
