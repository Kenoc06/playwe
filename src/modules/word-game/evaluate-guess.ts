export type LetterStatus = "correct" | "present" | "absent";

const ALLOWED_LETTER = /^[A-ZÑ]$/;

/** Mayúsculas, sin espacios en los extremos y con la Ñ en su forma compuesta. */
export function normalizeWord(input: string): string {
  return input.normalize("NFC").trim().toUpperCase();
}

export type GuessValidation =
  { ok: true; word: string } | { ok: false; reason: "length" | "characters" };

export function validateGuess(input: string, expectedLength: number): GuessValidation {
  const word = normalizeWord(input);
  const letters = Array.from(word);
  if (letters.length !== expectedLength) return { ok: false, reason: "length" };
  if (!letters.every((letter) => ALLOWED_LETTER.test(letter))) {
    return { ok: false, reason: "characters" };
  }
  return { ok: true, word };
}

export function evaluateGuess(guess: string, answer: string): LetterStatus[] {
  const guessLetters = Array.from(guess);
  const answerLetters = Array.from(answer);
  if (guessLetters.length !== answerLetters.length) {
    throw new Error("El intento y la respuesta deben tener la misma longitud.");
  }

  const result = guessLetters.map((): LetterStatus => "absent");
  const available = new Map<string, number>();

  // Primera pasada: verdes. Las letras de la respuesta que no son verdes quedan disponibles.
  guessLetters.forEach((letter, i) => {
    if (letter === answerLetters[i]) {
      result[i] = "correct";
    } else {
      available.set(answerLetters[i], (available.get(answerLetters[i]) ?? 0) + 1);
    }
  });

  // Segunda pasada: amarillos, consumiendo las apariciones disponibles.
  guessLetters.forEach((letter, i) => {
    if (result[i] === "correct") return;
    const left = available.get(letter) ?? 0;
    if (left > 0) {
      result[i] = "present";
      available.set(letter, left - 1);
    }
  });

  return result;
}
