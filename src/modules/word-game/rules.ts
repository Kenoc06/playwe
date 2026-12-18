/** Máximo de intentos por partida (especificación 5.2). */
export const MAX_ATTEMPTS = 7;

/**
 * Cantidad de intentos ya enviados a partir de la cual se muestra la pista.
 * 4 = la pista aparece al empezar el quinto intento. Pendiente de confirmar.
 */
export const HINT_UNLOCK_AFTER_GUESSES = 4;

export function isHintUnlocked(submittedGuesses: number): boolean {
  return submittedGuesses >= HINT_UNLOCK_AFTER_GUESSES;
}
