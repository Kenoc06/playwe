import type { CharacterName } from "@/schemas/character";
import { normalizeSearch } from "@/utils/normalize-text";

export type CharacterSuggestion = {
  id: string;
  name: string;
  /** Nombre alternativo por el que coincidió la búsqueda (null si fue el nombre principal). */
  matchedAlias: string | null;
};

/** "José (hijo de Jacob)" -> "José" */
function baseName(name: string): string {
  return name.replace(/\s*\(.*\)\s*$/, "");
}

/** 0: empieza igual, 1: una palabra empieza igual, 2: contiene el texto. */
function rank(key: string, query: string): number | null {
  if (key.startsWith(query)) return 0;
  if (key.split(" ").some((word) => word.startsWith(query))) return 1;
  if (key.includes(query)) return 2;
  return null;
}

export function searchCharacters(
  list: readonly CharacterName[],
  rawQuery: string,
  limit = 8,
): CharacterSuggestion[] {
  const query = normalizeSearch(rawQuery);
  if (query === "") return [];

  const hits: { suggestion: CharacterSuggestion; score: number }[] = [];

  for (const item of list) {
    let best: number | null = null;
    let matchedAlias: string | null = null;

    for (const key of [normalizeSearch(baseName(item.name)), normalizeSearch(item.name)]) {
      const score = rank(key, query);
      if (score !== null && (best === null || score < best)) best = score;
    }
    for (const alias of item.aliases) {
      const score = rank(normalizeSearch(alias), query);
      if (score !== null && (best === null || score < best)) {
        best = score;
        matchedAlias = alias;
      }
    }

    if (best !== null) {
      hits.push({ suggestion: { id: item.id, name: item.name, matchedAlias }, score: best });
    }
  }

  return hits
    .sort((a, b) => a.score - b.score || a.suggestion.name.localeCompare(b.suggestion.name, "es"))
    .slice(0, limit)
    .map((hit) => hit.suggestion);
}
