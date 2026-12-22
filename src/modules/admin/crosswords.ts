/**
 * Reglas de la gestión de crucigramas (panel administrativo). Lógica pura, sin acceso a datos.
 *
 * Estados del crucigrama: el administrador solo elige Borrador o Revisado. "Programado" y
 * "Publicado" se deducen de la fecha asignada (futura = programado; hoy o antes = publicado).
 * Por dentro, tener fecha equivale a status = 'published' (la base exige fecha en ese estado,
 * y las funciones públicas ya solo entregan fechas hasta hoy).
 */

export type CrosswordStatus = "draft" | "reviewed" | "scheduled" | "published";

export const CROSSWORD_STATUS_LABELS: Record<CrosswordStatus, string> = {
  draft: "Borrador",
  reviewed: "Revisado",
  scheduled: "Programado",
  published: "Publicado",
};

export const ALLOWED_WORD_COUNTS = [6, 7] as const;

export function effectiveCrosswordStatus(
  stored: string,
  assignedDate: string | null,
  today: string,
): CrosswordStatus {
  if (assignedDate) return assignedDate > today ? "scheduled" : "published";
  return stored === "draft" ? "draft" : "reviewed";
}

export type BankWordStatus = "draft" | "reviewed";

/** En el banco, todo lo que no sea borrador (por ejemplo lo cargado con scripts) cuenta como revisado. */
export function normalizeBankStatus(stored: string): BankWordStatus {
  return stored === "draft" ? "draft" : "reviewed";
}

export function wordCountProblem(count: number): string | null {
  return (ALLOWED_WORD_COUNTS as readonly number[]).includes(count)
    ? null
    : `Elige 6 o 7 palabras (tienes ${count}).`;
}

export type CrosswordAssignInput = {
  storedStatus: string;
  assignedDate: string | null;
  targetDate: string;
  /** Si otro crucigrama ya ocupa `targetDate`. */
  taken: boolean;
  today: string;
};

export function crosswordAssignBlockReason(input: CrosswordAssignInput): string | null {
  const { storedStatus, assignedDate, targetDate, taken, today } = input;
  if (targetDate < today) return "Solo se puede programar hoy o una fecha futura.";
  if (assignedDate) {
    return assignedDate <= today
      ? `Este crucigrama ya se publicó el ${assignedDate}.`
      : `Este crucigrama ya está programado para el ${assignedDate}. Quita esa asignación primero.`;
  }
  if (storedStatus === "draft") return "Márcalo como Revisado antes de programarlo.";
  if (taken) return "Esa fecha ya tiene otro crucigrama. Quita esa asignación primero.";
  return null;
}

export function crosswordUnassignBlockReason(
  assignedDate: string | null,
  today: string,
): string | null {
  if (!assignedDate) return "Este crucigrama no tiene fecha asignada.";
  if (assignedDate <= today) {
    return `Ya se publicó el ${assignedDate}: los jugadores lo vieron y no se puede quitar.`;
  }
  return null;
}

/** Con fecha asignada no se toca el tablero, el estado ni se elimina. */
export function crosswordLockedReason(assignedDate: string | null, today: string): string | null {
  if (!assignedDate) return null;
  return assignedDate <= today
    ? `Ya se publicó el ${assignedDate}: no se puede modificar ni eliminar.`
    : `Está programado para el ${assignedDate}. Quita la asignación antes de modificarlo o eliminarlo.`;
}

export function bankWordTextLockReason(usedBy: number): string | null {
  if (usedBy === 0) return null;
  return usedBy === 1
    ? "La usa 1 crucigrama: cambiar la palabra descuadraría su tablero. Puedes corregir la adivinanza y la referencia."
    : `La usan ${usedBy} crucigramas: cambiar la palabra descuadraría sus tableros. Puedes corregir la adivinanza y la referencia.`;
}

export function bankWordDeleteBlockReason(usedBy: number): string | null {
  if (usedBy === 0) return null;
  return usedBy === 1
    ? "La usa 1 crucigrama. Elimina o cambia ese crucigrama antes de borrarla."
    : `La usan ${usedBy} crucigramas. Elimina o cambia esos crucigramas antes de borrarla.`;
}
