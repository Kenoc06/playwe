import { evaluateGuess, normalizeWord, validateGuess, type LetterStatus } from "./evaluate-guess";
import { MAX_ATTEMPTS } from "./rules";

export type Guess = { word: string; statuses: LetterStatus[] };
export type GameStatus = "playing" | "won" | "lost";
export type WordGameState = { guesses: Guess[]; status: GameStatus };

export function createInitialState(): WordGameState {
  return { guesses: [], status: "playing" };
}

/** Registra un intento. Acertar en el último intento cuenta como victoria. */
export function applyGuess(
  state: WordGameState,
  rawGuess: string,
  rawAnswer: string,
): WordGameState {
  if (state.status !== "playing") throw new Error("La partida ya terminó.");

  const answer = normalizeWord(rawAnswer);
  const validation = validateGuess(rawGuess, Array.from(answer).length);
  if (!validation.ok) throw new Error(`Intento inválido: ${validation.reason}`);

  const statuses = evaluateGuess(validation.word, answer);
  const guesses = [...state.guesses, { word: validation.word, statuses }];
  const won = statuses.every((status) => status === "correct");
  const status = won ? "won" : guesses.length >= MAX_ATTEMPTS ? "lost" : "playing";

  return { guesses, status };
}
