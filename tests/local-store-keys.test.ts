import { describe, expect, it } from "vitest";
import { listKeys, writeRaw } from "../src/lib/storage/local-store";
import { STORAGE_VERSION_KEY } from "../src/lib/storage/migrations";

describe("listKeys", () => {
  it("lista solo las claves con el prefijo exacto", () => {
    writeRaw("playwe:v1:word:2026-12-17", "{}");
    writeRaw("playwe:v1:word-published:2026-12-17", "{}");
    writeRaw("playwe:v1:character:2026-12-17", "{}");

    expect(listKeys("playwe:v1:word:")).toEqual(["playwe:v1:word:2026-12-17"]);
  });

  it("devuelve una lista vacía si no hay coincidencias", () => {
    expect(listKeys("playwe:v1:no-existe:")).toEqual([]);
  });
});

describe("versión del almacenamiento", () => {
  it("se marca en el primer uso", () => {
    expect(window.localStorage.getItem(STORAGE_VERSION_KEY)).toBe("1");
  });
});
