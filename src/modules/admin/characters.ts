/**
 * Reglas de la gestión de personajes (panel administrativo). Lógica pura, sin acceso a datos.
 *
 * Estados: a diferencia de las palabras, un personaje "publicado" entra al juego (autocompletado,
 * modo aleatorio y puede ser el del día), aunque no tenga fecha. Por eso aquí el administrador
 * elige entre borrador, revisado y publicado. Para programarlo en una fecha debe estar publicado.
 */
import { normalizeSearch } from "@/utils/normalize-text";

export type CharacterStatus = "draft" | "reviewed" | "published";

export const CHARACTER_STATUS_LABELS: Record<CharacterStatus, string> = {
  draft: "Borrador",
  reviewed: "Revisado",
  published: "Publicado",
};

/** Valores guardados que la base permite pero la aplicación no usa se tratan como "publicado". */
export function normalizeCharacterStatus(stored: string): CharacterStatus {
  if (stored === "draft" || stored === "reviewed") return stored;
  return "published";
}

export const TAG_SLUGS = {
  gender: "genero",
  book: "libro",
  epoch: "epoca",
  jobs: "ocupacion",
  peoples: "pueblo",
  qualities: "cualidad",
  relation: "relacion",
} as const;

export const MAX_QUALITIES = 2;

export type CharacterSelection = {
  gender: string;
  book: string;
  epoch: string;
  jobs: string[];
  peoples: string[];
  qualities: string[];
  relationType: string | null;
  relationDetail: string | null;
};

export type TagPayload = { slug: string; value: string; detail: string | null };

/** Etiquetas del personaje en el formato que recibe `admin_save_character`. */
export function buildTagPayload(selection: CharacterSelection): TagPayload[] {
  const payload: TagPayload[] = [
    { slug: TAG_SLUGS.gender, value: selection.gender, detail: null },
    { slug: TAG_SLUGS.book, value: selection.book, detail: null },
    { slug: TAG_SLUGS.epoch, value: selection.epoch, detail: null },
    ...selection.jobs.map((value) => ({ slug: TAG_SLUGS.jobs, value, detail: null })),
    ...selection.peoples.map((value) => ({ slug: TAG_SLUGS.peoples, value, detail: null })),
    ...selection.qualities.map((value) => ({ slug: TAG_SLUGS.qualities, value, detail: null })),
  ];
  if (selection.relationType) {
    payload.push({
      slug: TAG_SLUGS.relation,
      value: selection.relationType,
      detail: selection.relationDetail,
    });
  }
  return payload;
}

/** Valores permitidos por etiqueta (slug -> valores de la lista cerrada). */
export type Vocabulary = Record<string, string[]>;

/**
 * Comprueba que cada valor elegido exista en su lista cerrada.
 * Devuelve { campo del formulario: mensaje }. Vacío si todo es válido.
 */
export function vocabularyErrors(
  selection: CharacterSelection,
  vocabulary: Vocabulary,
): Record<string, string> {
  const errors: Record<string, string> = {};
  const allowed = (slug: string) => new Set(vocabulary[slug] ?? []);

  const single = (field: string, slug: string, value: string) => {
    if (!allowed(slug).has(value)) errors[field] = "Elige un valor de la lista.";
  };
  const multi = (field: string, slug: string, values: string[]) => {
    const set = allowed(slug);
    if (values.some((value) => !set.has(value)))
      errors[field] = "Hay un valor que no está en la lista.";
  };

  single("gender", TAG_SLUGS.gender, selection.gender);
  single("book", TAG_SLUGS.book, selection.book);
  single("epoch", TAG_SLUGS.epoch, selection.epoch);
  multi("jobs", TAG_SLUGS.jobs, selection.jobs);
  multi("peoples", TAG_SLUGS.peoples, selection.peoples);
  multi("qualities", TAG_SLUGS.qualities, selection.qualities);
  if (selection.relationType) single("relation_type", TAG_SLUGS.relation, selection.relationType);
  return errors;
}

/** Una línea por nombre; sin vacíos ni repetidos (por la forma de buscarlos). */
export function parseAliasLines(text: string): Array<{ alias: string; searchKey: string }> {
  const seen = new Set<string>();
  const result: Array<{ alias: string; searchKey: string }> = [];
  for (const line of text.split(/\r?\n/)) {
    const alias = line.replace(/\s+/g, " ").trim();
    if (!alias) continue;
    const searchKey = normalizeSearch(alias);
    if (!searchKey || seen.has(searchKey)) continue;
    seen.add(searchKey);
    result.push({ alias, searchKey });
  }
  return result;
}

/** Una referencia bíblica por línea. */
export function parseReferenceLines(text: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const line of text.split(/\r?\n/)) {
    const reference = line.replace(/\s+/g, " ").trim();
    if (!reference || seen.has(reference)) continue;
    seen.add(reference);
    result.push(reference);
  }
  return result;
}

const isPublishedDate = (assignedDate: string | null, today: string) =>
  assignedDate !== null && assignedDate <= today;

export type CharacterAssignInput = {
  status: CharacterStatus;
  isActive: boolean;
  assignedDate: string | null;
  targetDate: string;
  /** Personaje que ya ocupa `targetDate`, si lo hay. */
  takenBy: string | null;
  today: string;
};

export function characterAssignBlockReason(input: CharacterAssignInput): string | null {
  const { status, isActive, assignedDate, targetDate, takenBy, today } = input;
  if (targetDate < today) return "Solo se puede programar hoy o una fecha futura.";
  if (assignedDate) {
    return assignedDate <= today
      ? `Este personaje ya fue el del día ${assignedDate}; no se puede volver a programar.`
      : `Este personaje ya está programado para el ${assignedDate}. Quita esa asignación primero.`;
  }
  if (!isActive) return "El personaje está desactivado. Actívalo antes de programarlo.";
  if (status !== "published") return "Publica el personaje antes de programarlo.";
  if (takenBy) return `Esa fecha ya tiene a ${takenBy}. Quita esa asignación primero.`;
  return null;
}

export function characterUnassignBlockReason(
  assignedDate: string | null,
  today: string,
): string | null {
  if (!assignedDate) return "Este personaje no tiene fecha asignada.";
  if (assignedDate <= today) {
    return `Ya fue el personaje del ${assignedDate}: los jugadores lo vieron y no se puede quitar.`;
  }
  return null;
}

export function characterDeleteBlockReason(
  assignedDate: string | null,
  today: string,
): string | null {
  if (!assignedDate) return null;
  return assignedDate <= today
    ? `Ya fue el personaje del ${assignedDate}: no se puede eliminar para no romper ese desafío.`
    : `Está programado para el ${assignedDate}. Quita esa asignación antes de eliminarlo.`;
}

/**
 * Con fecha asignada (futura o pasada) el personaje debe seguir publicado y activo,
 * o ese día quedaría sin desafío.
 */
export function characterVisibilityBlockReason(
  next: { status: CharacterStatus; isActive: boolean },
  assignedDate: string | null,
  today: string,
): string | null {
  if (!assignedDate) return null;
  if (next.isActive && next.status === "published") return null;
  if (isPublishedDate(assignedDate, today)) {
    return `Ya fue el personaje del ${assignedDate}: debe seguir publicado y activo para no perder ese desafío.`;
  }
  return `Está programado para el ${assignedDate}. Quita la asignación antes de despublicarlo o desactivarlo.`;
}

/** Valores de una lista cerrada: reglas para añadir, renombrar y borrar. */
export function optionDeleteBlockReason(usedBy: number): string | null {
  if (usedBy === 0) return null;
  return usedBy === 1
    ? "Lo usa 1 personaje. Cámbialo en ese personaje antes de eliminar el valor."
    : `Lo usan ${usedBy} personajes. Cámbialos antes de eliminar el valor.`;
}

/** Listas que no se pueden editar desde el panel: el juego depende de sus valores exactos. */
export const FIXED_TAG_SLUGS: readonly string[] = [TAG_SLUGS.gender];
