import { describe, expect, it } from "vitest";
import { resumedStart } from "@/lib/time/active-time";

describe("resumedStart", () => {
  it("descuenta el tiempo fuera del sitio", () => {
    expect(resumedStart(1_000, 10_000, 70_000)).toBe(61_000);
  });

  it("no cambia nada sin registro previo o con pausas mínimas", () => {
    expect(resumedStart(1_000, null, 70_000)).toBe(1_000);
    expect(resumedStart(1_000, 10_000, 11_000)).toBe(1_000);
  });

  it("ignora el registro de una partida anterior", () => {
    expect(resumedStart(50_000, 10_000, 50_500)).toBe(50_000);
  });
});
