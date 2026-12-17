import { appConfig } from "@/config/app";

export const TIME_ZONE = appConfig.timeZone;

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Fecha del desafío (YYYY-MM-DD) según la hora de Panamá, nunca la del navegador. */
export function getChallengeDate(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** Comprueba que sea YYYY-MM-DD y una fecha real (rechaza 2026-02-30). */
export function isValidChallengeDate(value: string): boolean {
  const match = DATE_RE.exec(value);
  if (!match) return false;
  const [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

/** Suma (o resta) días a una fecha YYYY-MM-DD con aritmética de calendario pura. */
export function addDays(date: string, days: number): string {
  if (!isValidChallengeDate(date)) throw new Error(`Fecha inválida: ${date}`);
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** Milisegundos que faltan para las 00:00 de Panamá (cuándo cambia el desafío). */
export function msUntilNextChallenge(now: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    hourCycle: "h23",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const elapsed =
    ((get("hour") * 60 + get("minute")) * 60 + get("second")) * 1000 + now.getUTCMilliseconds();
  return 24 * 60 * 60 * 1000 - elapsed;
}
