import { describe, expect, it } from "vitest";
import {
  addDays,
  getChallengeDate,
  isValidChallengeDate,
  msUntilNextChallenge,
} from "@/lib/date/panama";

describe("getChallengeDate (America/Panama, UTC-5)", () => {
  it("23:59:59 en Panamá sigue siendo el mismo día", () => {
    expect(getChallengeDate(new Date("2026-12-17T04:59:59Z"))).toBe("2026-12-16");
  });
  it("00:00:00 en Panamá cambia de día", () => {
    expect(getChallengeDate(new Date("2026-12-17T05:00:00Z"))).toBe("2026-12-17");
  });
  it("no depende de la zona del visitante: 01:00 UTC aún es el día anterior en Panamá", () => {
    expect(getChallengeDate(new Date("2026-01-01T01:00:00Z"))).toBe("2025-12-31");
  });
  it("cambia de año a medianoche de Panamá", () => {
    expect(getChallengeDate(new Date("2027-01-01T05:00:00Z"))).toBe("2027-01-01");
  });
});

describe("isValidChallengeDate", () => {
  it("acepta fechas reales, incluido 29 de febrero bisiesto", () => {
    expect(isValidChallengeDate("2026-12-16")).toBe(true);
    expect(isValidChallengeDate("2028-02-29")).toBe(true);
  });
  it("rechaza formatos y fechas imposibles", () => {
    expect(isValidChallengeDate("2026-02-30")).toBe(false);
    expect(isValidChallengeDate("2027-02-29")).toBe(false);
    expect(isValidChallengeDate("16/12/2026")).toBe(false);
    expect(isValidChallengeDate("2026-13-01")).toBe(false);
  });
});

describe("addDays", () => {
  it("cruza fin de mes y de año", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });
  it("respeta años bisiestos", () => {
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
  });
  it("lanza error con fecha inválida", () => {
    expect(() => addDays("2026-02-30", 1)).toThrow();
  });
});

describe("msUntilNextChallenge", () => {
  it("faltan 30 s a las 23:59:30 de Panamá", () => {
    expect(msUntilNextChallenge(new Date("2026-12-17T04:59:30Z"))).toBe(30_000);
  });
  it("faltan 24 h exactas a las 00:00:00 de Panamá", () => {
    expect(msUntilNextChallenge(new Date("2026-12-17T05:00:00Z"))).toBe(86_400_000);
  });
});
