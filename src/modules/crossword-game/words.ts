export const MIN_WORD_LENGTH = 3;
export const MAX_WORD_LENGTH = 12;
export const ALLOWED_WORD_COUNTS: number[] = [6, 7];
export const WORD_PATTERN = /^[A-ZÑ]{3,12}$/;

const ENYE_PLACEHOLDER = "\uE000";

/** Mayúsculas, sin tildes y conservando la Ñ. */
export function normalizeWord(raw: string): string {
  return raw
    .normalize("NFC")
    .trim()
    .toUpperCase()
    .replace(/Ñ/g, ENYE_PLACEHOLDER)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(new RegExp(ENYE_PLACEHOLDER, "g"), "Ñ");
}

export function validateWordList(words: string[]): {
  problems: string[];
  problematicWords: string[];
} {
  const problems: string[] = [];
  const problematic = new Set<string>();

  if (!ALLOWED_WORD_COUNTS.includes(words.length)) {
    problems.push(`Se necesitan 6 o 7 palabras y se recibieron ${words.length}.`);
  }

  const seen = new Set<string>();
  for (const word of words) {
    if (!WORD_PATTERN.test(word)) {
      problems.push(
        `"${word}" no es válida: solo letras A-Z y Ñ, sin espacios, de ${MIN_WORD_LENGTH} a ${MAX_WORD_LENGTH} letras.`,
      );
      problematic.add(word);
    }
    if (seen.has(word)) {
      problems.push(`La palabra "${word}" está repetida.`);
      problematic.add(word);
    }
    seen.add(word);
  }

  return { problems, problematicWords: [...problematic] };
}
