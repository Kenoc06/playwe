export type Orientation = "across" | "down";

export interface CrosswordEntry {
  /** Posición de la palabra en la lista recibida. */
  wordIndex: number;
  word: string;
  orientation: Orientation;
  row: number;
  column: number;
  length: number;
  /** Número de pista; si un horizontal y un vertical empiezan en la misma casilla, comparten número. */
  number: number;
}

export interface CrosswordBoard {
  width: number;
  height: number;
  /** Una cadena por fila; "#" es una casilla bloqueada. */
  rows: string[];
  entries: CrosswordEntry[];
  intersections: number;
}

export interface GenerateOptions {
  seed?: number;
  timeBudgetMs?: number;
  maxAttempts?: number;
  maxNodesPerAttempt?: number;
  maxSize?: number;
}

export type GenerateResult =
  | { ok: true; board: CrosswordBoard; attempts: number }
  | { ok: false; problems: string[]; problematicWords: string[] };
