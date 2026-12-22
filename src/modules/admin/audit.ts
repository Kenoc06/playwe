/** Reglas de presentación del historial de cambios (panel administrativo). Lógica pura. */

export type AuditOperation = "insert" | "update" | "delete";

export const AUDIT_OPERATIONS: { value: AuditOperation; label: string; verb: string }[] = [
  { value: "insert", label: "Creaciones", verb: "Creó" },
  { value: "update", label: "Modificaciones", verb: "Modificó" },
  { value: "delete", label: "Eliminaciones", verb: "Eliminó" },
];

export const AUDIT_TABLES: { value: string; label: string; singular: string }[] = [
  { value: "words", label: "Palabras", singular: "la palabra" },
  { value: "daily_words", label: "Palabra del día", singular: "la asignación de palabra" },
  { value: "characters", label: "Personajes", singular: "el personaje" },
  { value: "character_aliases", label: "Nombres alternativos", singular: "el nombre alternativo" },
  { value: "character_tag_options", label: "Listas de etiquetas", singular: "el valor de lista" },
  { value: "character_tag_values", label: "Etiquetas de personajes", singular: "la etiqueta" },
  { value: "daily_characters", label: "Personaje del día", singular: "la asignación de personaje" },
  { value: "crossword_words", label: "Banco del crucigrama", singular: "la palabra del banco" },
  { value: "crosswords", label: "Crucigramas", singular: "el crucigrama" },
  { value: "leaderboard_entries", label: "Rankings", singular: "el resultado del ranking" },
];

export function isAuditTable(value: string): boolean {
  return AUDIT_TABLES.some((table) => table.value === value);
}

export function isAuditOperation(value: string): value is AuditOperation {
  return AUDIT_OPERATIONS.some((operation) => operation.value === value);
}

export function auditTableLabel(table: string): string {
  return AUDIT_TABLES.find((item) => item.value === table)?.label ?? table;
}

export type AuditRow = {
  id: number;
  createdAt: string;
  actor: string;
  tableName: string;
  recordId: string | null;
  operation: AuditOperation;
  oldData: Record<string, unknown> | null;
  newData: Record<string, unknown> | null;
};

export type FieldChange = {
  field: string;
  label: string;
  before: string | null;
  after: string | null;
};

const IGNORED_FIELDS = new Set(["id", "created_at", "updated_at"]);

const FIELD_LABELS: Record<string, string> = {
  word: "Palabra",
  hint: "Pista",
  meaning: "Significado",
  category: "Categoría",
  difficulty: "Dificultad",
  status: "Estado",
  is_active: "Activo",
  challenge_date: "Fecha",
  word_id: "Palabra (id)",
  character_id: "Personaje (id)",
  primary_name: "Nombre principal",
  description: "Descripción",
  display_name: "Nombre público",
  attempts: "Intentos",
  completion_time_ms: "Tiempo (ms)",
  game_mode: "Modo",
  clue: "Adivinanza",
  biblical_reference: "Referencia bíblica",
  grid_width: "Ancho",
  grid_height: "Alto",
  grid_data: "Tablero",
  value: "Valor",
  alias: "Nombre alternativo",
  name: "Nombre",
};

function fieldLabel(field: string): string {
  return FIELD_LABELS[field] ?? field;
}

const MAX_VALUE_LENGTH = 120;

export function describeValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "(vacío)";
  if (typeof value === "boolean") return value ? "Sí" : "No";
  const text = typeof value === "object" ? JSON.stringify(value) : String(value);
  return text.length > MAX_VALUE_LENGTH ? `${text.slice(0, MAX_VALUE_LENGTH)}…` : text;
}

/** Campos que cambiaron. En una creación solo hay "después"; en una eliminación, solo "antes". */
export function diffChanges(
  oldData: Record<string, unknown> | null,
  newData: Record<string, unknown> | null,
): FieldChange[] {
  const fields = new Set([...Object.keys(oldData ?? {}), ...Object.keys(newData ?? {})]);
  const changes: FieldChange[] = [];

  for (const field of fields) {
    if (IGNORED_FIELDS.has(field)) continue;
    const before = oldData ? oldData[field] : undefined;
    const after = newData ? newData[field] : undefined;
    if (oldData && newData && JSON.stringify(before) === JSON.stringify(after)) continue;
    changes.push({
      field,
      label: fieldLabel(field),
      before: oldData ? describeValue(before) : null,
      after: newData ? describeValue(after) : null,
    });
  }

  return changes.sort((a, b) => a.label.localeCompare(b.label, "es"));
}

const NAME_FIELDS = [
  "word",
  "primary_name",
  "display_name",
  "alias",
  "name",
  "value",
  "challenge_date",
];

/** Nombre legible del elemento modificado, si se puede deducir. */
export function recordName(row: Pick<AuditRow, "oldData" | "newData">): string | null {
  const data = row.newData ?? row.oldData;
  if (!data) return null;
  for (const field of NAME_FIELDS) {
    const value = data[field];
    if (typeof value === "string" && value.trim() !== "") return value;
  }
  return null;
}

/** Frase corta: "Modificó la palabra «David»". */
export function summarizeAudit(row: AuditRow): string {
  const verb = AUDIT_OPERATIONS.find((item) => item.value === row.operation)?.verb ?? row.operation;
  const singular =
    AUDIT_TABLES.find((item) => item.value === row.tableName)?.singular ?? row.tableName;
  const name = recordName(row);
  return name ? `${verb} ${singular} «${name}»` : `${verb} ${singular}`;
}
