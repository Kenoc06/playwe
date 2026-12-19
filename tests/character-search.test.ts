import { describe, expect, it } from "vitest";
import { searchCharacters } from "@/modules/character-game";
import type { CharacterName } from "@/schemas/character";
import { normalizeSearch } from "@/utils/normalize-text";

const names: CharacterName[] = [
  { id: "1", name: "Pedro", aliases: ["Simón", "Cefas", "Simón Pedro"] },
  { id: "2", name: "Pablo", aliases: ["Saulo", "Saulo de Tarso"] },
  { id: "3", name: "José (hijo de Jacob)", aliases: ["Josifías"] },
  { id: "4", name: "José (esposo de María)", aliases: [] },
  { id: "5", name: "María Magdalena", aliases: ["María de Magdala"] },
  { id: "6", name: "Míriam", aliases: [] },
];

describe("normalizeSearch", () => {
  it("ignora mayúsculas, tildes y espacios sobrantes", () => {
    expect(normalizeSearch("  ÉXODO  ")).toBe("exodo");
    expect(normalizeSearch("María   Magdalena")).toBe("maria magdalena");
  });
  it("conserva la ñ", () => {
    expect(normalizeSearch("Ñandú")).toBe("ñandu");
  });
});

describe("searchCharacters", () => {
  it("no devuelve nada con un texto vacío o sin coincidencias", () => {
    expect(searchCharacters(names, "")).toEqual([]);
    expect(searchCharacters(names, "   ")).toEqual([]);
    expect(searchCharacters(names, "zzz")).toEqual([]);
  });
  it("encuentra por el principio del nombre", () => {
    expect(searchCharacters(names, "ped")[0]?.name).toBe("Pedro");
  });
  it("encuentra por un nombre alternativo e indica cuál", () => {
    expect(searchCharacters(names, "cefas")).toEqual([
      { id: "1", name: "Pedro", matchedAlias: "Cefas" },
    ]);
    expect(searchCharacters(names, "saulo")[0]).toMatchObject({ name: "Pablo" });
  });
  it("prefiere el nombre principal cuando también coincide", () => {
    expect(searchCharacters(names, "pedro")[0]?.matchedAlias).toBeNull();
  });
  it("ignora tildes al escribir y al comparar", () => {
    expect(searchCharacters(names, "miriam")[0]?.name).toBe("Míriam");
    expect(
      searchCharacters(names, "josé")
        .map((item) => item.id)
        .sort(),
    ).toEqual(["3", "4"]);
  });
  it("encuentra por cualquier palabra del nombre", () => {
    expect(searchCharacters(names, "magdalena")[0]?.name).toBe("María Magdalena");
  });
  it("respeta el límite de resultados", () => {
    expect(searchCharacters(names, "a", 2)).toHaveLength(2);
  });
});
