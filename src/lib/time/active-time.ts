/** Una pausa menor que esto no se descuenta (el latido es cada segundo). */
const TOLERANCE_MS = 2000;

/** Adelanta el inicio del cronómetro para no contar el tiempo fuera del sitio. */
export function resumedStart(startedAt: number, lastSeen: number | null, now: number): number {
  if (lastSeen === null) return startedAt;
  const away = now - Math.max(lastSeen, startedAt);
  return away > TOLERANCE_MS ? startedAt + away : startedAt;
}
