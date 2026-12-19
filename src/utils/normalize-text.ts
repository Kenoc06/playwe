/** Minúsculas, sin tildes (conserva la ñ) y con espacios compactados. */
export function normalizeSearch(text: string): string {
  return text
    .toLowerCase()
    .replace(/ñ/g, "\u0001")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\u0001/g, "ñ")
    .replace(/\s+/g, " ")
    .trim();
}
