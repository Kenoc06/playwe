/**
 * Reglas de la gestión de palabras (panel administrativo). Lógica pura.
 *
 * El administrador solo elige Borrador o Revisada. "Programada" y "Publicada" se deducen
 * de la fecha asignada: futura = programada; hoy o antes = publicada.
 */

export type StoredWordStatus = "draft" | "reviewed";
export type WordStatus = "draft" | "reviewed" | "scheduled" | "published";
export type Difficulty = "Facil" | "Media" | "Dificil";

export const WORD_STATUS_LABELS: Record<WordStatus, string> = {
  draft: "Borrador",
  reviewed: "Revisada",
  scheduled: "Programada",
  published: "Publicada",
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  Facil: "Fácil",
  Media: "Media",
  Dificil: "Difícil",
};

/** 1-6 letras Fácil, 7-9 Media, 10-12 Difícil. */
export function difficultyForLength(length: number): Difficulty {
  if (length <= 6) return "Facil";
  if (length <= 9) return "Media";
  return "Dificil";
}

export function effectiveStatus(
  stored: string,
  assignedDate: string | null,
  today: string,
): WordStatus {
  if (assignedDate) return assignedDate > today ? "scheduled" : "published";
  return stored === "draft" ? "draft" : "reviewed";
}

/** Si una palabra tuviera varias fechas, se muestra la más próxima en el pasado... la más antigua. */
export function pickAssignedDate(dates: string[]): string | null {
  if (dates.length === 0) return null;
  return [...dates].sort()[0];
}

/** Primer día desde hoy que no está ocupado. */
export function firstFreeDate(taken: Set<string>, today: string): string {
  let date = today;
  for (let i = 0; i < 3650; i++) {
    if (!taken.has(date)) return date;
    date = nextDay(date);
  }
  return date;
}

function nextDay(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
}

export type AssignInput = {
  status: StoredWordStatus;
  isActive: boolean;
  assignedDate: string | null;
  targetDate: string;
  /** Palabra que ya ocupa `targetDate`, si la hay. */
  takenBy: string | null;
  today: string;
};

export function assignBlockReason(input: AssignInput): string | null {
  const { status, isActive, assignedDate, targetDate, takenBy, today } = input;
  if (targetDate < today) return "Solo se puede programar hoy o una fecha futura.";
  if (assignedDate) {
    return assignedDate <= today
      ? `Esta palabra ya fue la del día ${assignedDate}; no se puede volver a programar.`
      : `Esta palabra ya está programada para el ${assignedDate}. Quita esa asignación primero.`;
  }
  if (!isActive) return "La palabra está desactivada. Actívala antes de programarla.";
  if (status !== "reviewed") return "Márcala como Revisada antes de programarla.";
  if (takenBy) return `Esa fecha ya tiene la palabra ${takenBy}. Quita esa asignación primero.`;
  return null;
}

export function unassignBlockReason(assignedDate: string | null, today: string): string | null {
  if (!assignedDate) return "Esta palabra no tiene fecha asignada.";
  if (assignedDate <= today) {
    return `Ya fue la palabra del ${assignedDate}: los jugadores la vieron y no se puede quitar.`;
  }
  return null;
}

export function deleteBlockReason(assignedDate: string | null, today: string): string | null {
  if (!assignedDate) return null;
  return assignedDate <= today
    ? `Ya fue la palabra del ${assignedDate}: no se puede eliminar para no romper ese desafío.`
    : `Está programada para el ${assignedDate}. Quita la asignación antes de eliminarla.`;
}

/** Una palabra ya publicada no cambia de texto (sí su pista, significado y categoría). */
export function wordTextLockReason(assignedDate: string | null, today: string): string | null {
  if (assignedDate && assignedDate <= today) {
    return `Ya fue la palabra del ${assignedDate}: el texto no se puede cambiar. Sí puedes corregir la pista, el significado y la categoría.`;
  }
  return null;
}

/** Reglas al guardar cambios de estado, visibilidad o texto. */
export function wordChangeBlockReason(
  current: { word: string; assignedDate: string | null },
  next: { word: string; status: StoredWordStatus; isActive: boolean },
  today: string,
): string | null {
  if (current.word !== next.word) {
    const locked = wordTextLockReason(current.assignedDate, today);
    if (locked) return locked;
  }
  if (current.assignedDate) {
    if (next.status === "draft") {
      return `Tiene fecha asignada (${current.assignedDate}): no puede volver a borrador. Quita la asignación primero.`;
    }
    if (!next.isActive && current.assignedDate <= today) {
      return `Ya fue la palabra del ${current.assignedDate}: no se puede desactivar o ese desafío quedaría vacío.`;
    }
  }
  return null;
}
