import type { LetterStatus } from "./evaluate-guess";

const RANK: Record<LetterStatus, number> = { absent: 1, present: 2, correct: 3 };

export type KeyboardState = Record<string, LetterStatus>;

/** Mejor estado conocido de cada letra: verde > amarillo > gris. */
export function buildKeyboardState(
  guesses: ReadonlyArray<{ word: string; statuses: readonly LetterStatus[] }>,
): KeyboardState {
  const state: KeyboardState = {};
  for (const guess of guesses) {
    Array.from(guess.word).forEach((letter, i) => {
      const status = guess.statuses[i];
      const current = state[letter];
      if (!current || RANK[status] > RANK[current]) state[letter] = status;
    });
  }
  return state;
}
