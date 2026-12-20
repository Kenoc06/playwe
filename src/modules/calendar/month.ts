const MONTH_RE = /^(\d{4})-(\d{2})$/;

/** Letras de la cabecera del calendario, con la semana empezando en lunes. */
export const WEEKDAY_LABELS = ["L", "M", "M", "J", "V", "S", "D"] as const;

function parseMonth(month: string): { year: number; monthIndex: number } {
  const match = MONTH_RE.exec(month);
  if (!match) throw new Error(`Mes inválido: ${month}`);
  const monthNumber = Number(match[2]);
  if (monthNumber < 1 || monthNumber > 12) throw new Error(`Mes inválido: ${month}`);
  return { year: Number(match[1]), monthIndex: monthNumber - 1 };
}

/** "2026-12-19" -> "2026-12". */
export function monthOf(date: string): string {
  return date.slice(0, 7);
}

/** Suma (o resta) meses a un mes "YYYY-MM". */
export function shiftMonth(month: string, delta: number): string {
  const { year, monthIndex } = parseMonth(month);
  return new Date(Date.UTC(year, monthIndex + delta, 1)).toISOString().slice(0, 7);
}

/**
 * Casillas del mes en semanas completas que empiezan en lunes.
 * Cada casilla es una fecha "YYYY-MM-DD" o null si es relleno.
 */
export function buildMonthGrid(month: string): (string | null)[] {
  const { year, monthIndex } = parseMonth(month);
  const offset = (new Date(Date.UTC(year, monthIndex, 1)).getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();

  const cells: (string | null)[] = Array.from({ length: offset }, () => null);
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(`${month}-${String(day).padStart(2, "0")}`);
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

/** "2026-12" -> "Diciembre de 2026". */
export function formatMonthLabel(month: string): string {
  const { year, monthIndex } = parseMonth(month);
  const label = new Intl.DateTimeFormat("es", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, monthIndex, 1)));
  return label.charAt(0).toUpperCase() + label.slice(1);
}
