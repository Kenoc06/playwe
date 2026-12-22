import { describe, expect, it } from "vitest";
import {
  buildTagPayload,
  characterAssignBlockReason,
  characterDeleteBlockReason,
  characterUnassignBlockReason,
  characterVisibilityBlockReason,
  normalizeCharacterStatus,
  optionDeleteBlockReason,
  parseAliasLines,
  parseReferenceLines,
  vocabularyErrors,
  type CharacterSelection,
} from "@/modules/admin/characters";
import { parseCharacterForm, parseOptionForm } from "@/schemas/admin-character";

const TODAY = "2026-12-21";

const selection: CharacterSelection = {
  gender: "Masculino",
  book: "Génesis",
  epoch: "Época A",
  jobs: ["Pastor", "Mártir"],
  peoples: ["Familia humana primitiva"],
  qualities: ["Fe"],
  relationType: "Hermano de",
  relationDetail: "Caín",
};

const vocabulary = {
  genero: ["Masculino", "Femenino"],
  libro: ["Génesis"],
  epoca: ["Época A"],
  ocupacion: ["Pastor", "Mártir"],
  pueblo: ["Familia humana primitiva"],
  cualidad: ["Fe", "Justicia"],
  relacion: ["Hermano de"],
};

describe("buildTagPayload", () => {
  it("genera una fila por valor, con la persona solo en la relación", () => {
    const payload = buildTagPayload(selection);
    expect(payload).toHaveLength(8);
    expect(payload.filter((p) => p.slug === "ocupacion").map((p) => p.value)).toEqual([
      "Pastor",
      "Mártir",
    ]);
    expect(payload.find((p) => p.slug === "relacion")).toEqual({
      slug: "relacion",
      value: "Hermano de",
      detail: "Caín",
    });
  });

  it("omite la relación si no hay tipo", () => {
    const payload = buildTagPayload({ ...selection, relationType: null, relationDetail: null });
    expect(payload.some((p) => p.slug === "relacion")).toBe(false);
  });
});

describe("vocabularyErrors", () => {
  it("acepta valores de las listas", () => {
    expect(vocabularyErrors(selection, vocabulary)).toEqual({});
  });

  it("rechaza valores fuera de la lista", () => {
    const errors = vocabularyErrors(
      { ...selection, jobs: ["Astronauta"], book: "Inventado" },
      vocabulary,
    );
    expect(errors.jobs).toBeDefined();
    expect(errors.book).toBeDefined();
    expect(errors.gender).toBeUndefined();
  });
});

describe("parseAliasLines", () => {
  it("separa por líneas, limpia espacios y calcula la clave sin tildes", () => {
    expect(parseAliasLines("  Saulo \n\nPablo de   Tarso\r\nJosé")).toEqual([
      { alias: "Saulo", searchKey: "saulo" },
      { alias: "Pablo de Tarso", searchKey: "pablo de tarso" },
      { alias: "José", searchKey: "jose" },
    ]);
  });

  it("descarta repetidos por su clave de búsqueda", () => {
    expect(parseAliasLines("José\njose\nJOSÉ")).toHaveLength(1);
  });

  it("conserva la ñ", () => {
    expect(parseAliasLines("Dueñas")[0].searchKey).toBe("dueñas");
  });
});

describe("parseReferenceLines", () => {
  it("una por línea, sin vacías ni repetidas", () => {
    expect(parseReferenceLines("Génesis 4:1\n\nGénesis 4:1\nHebreos 11:4")).toEqual([
      "Génesis 4:1",
      "Hebreos 11:4",
    ]);
  });
});

describe("reglas de programación", () => {
  const base = {
    status: "published" as const,
    isActive: true,
    assignedDate: null,
    targetDate: "2026-12-25",
    takenBy: null,
    today: TODAY,
  };

  it("permite programar un personaje publicado y activo en un día libre", () => {
    expect(characterAssignBlockReason(base)).toBeNull();
  });

  it("exige estar publicado y activo", () => {
    expect(characterAssignBlockReason({ ...base, status: "reviewed" })).toMatch(/Publica/);
    expect(characterAssignBlockReason({ ...base, isActive: false })).toMatch(/desactivado/);
  });

  it("no permite fechas pasadas, repetir personaje ni pisar una fecha ocupada", () => {
    expect(characterAssignBlockReason({ ...base, targetDate: "2026-12-20" })).toMatch(
      /hoy o una fecha futura/,
    );
    expect(characterAssignBlockReason({ ...base, assignedDate: "2026-12-30" })).toMatch(
      /Quita esa asignación/,
    );
    expect(characterAssignBlockReason({ ...base, assignedDate: "2026-12-01" })).toMatch(
      /no se puede volver/,
    );
    expect(characterAssignBlockReason({ ...base, takenBy: "David" })).toMatch(/David/);
  });
});

describe("protección de lo ya publicado", () => {
  it("solo se quitan asignaciones futuras", () => {
    expect(characterUnassignBlockReason("2026-12-22", TODAY)).toBeNull();
    expect(characterUnassignBlockReason(TODAY, TODAY)).toMatch(/no se puede quitar/);
    expect(characterUnassignBlockReason(null, TODAY)).toMatch(/no tiene fecha/);
  });

  it("no se elimina un personaje con fecha", () => {
    expect(characterDeleteBlockReason(null, TODAY)).toBeNull();
    expect(characterDeleteBlockReason("2026-12-22", TODAY)).toMatch(/Quita esa asignación/);
    expect(characterDeleteBlockReason("2026-12-01", TODAY)).toMatch(/no se puede eliminar/);
  });

  it("con fecha debe seguir publicado y activo", () => {
    const keep = { status: "published" as const, isActive: true };
    expect(characterVisibilityBlockReason(keep, "2026-12-22", TODAY)).toBeNull();
    expect(
      characterVisibilityBlockReason({ ...keep, isActive: false }, "2026-12-22", TODAY),
    ).toMatch(/Quita la asignación/);
    expect(
      characterVisibilityBlockReason({ ...keep, status: "draft" }, "2026-12-01", TODAY),
    ).toMatch(/seguir publicado/);
    expect(
      characterVisibilityBlockReason({ status: "draft", isActive: false }, null, TODAY),
    ).toBeNull();
  });
});

describe("estados y listas", () => {
  it("normaliza estados guardados", () => {
    expect(normalizeCharacterStatus("draft")).toBe("draft");
    expect(normalizeCharacterStatus("reviewed")).toBe("reviewed");
    expect(normalizeCharacterStatus("published")).toBe("published");
    expect(normalizeCharacterStatus("scheduled")).toBe("published");
  });

  it("un valor en uso no se elimina", () => {
    expect(optionDeleteBlockReason(0)).toBeNull();
    expect(optionDeleteBlockReason(1)).toMatch(/1 personaje/);
    expect(optionDeleteBlockReason(3)).toMatch(/3 personajes/);
  });
});

function form(entries: Array<[string, string]>): FormData {
  const data = new FormData();
  for (const [k, v] of entries) data.append(k, v);
  return data;
}

const validEntries: Array<[string, string]> = [
  ["name", "Abel"],
  ["name_info", ""],
  ["description", "Segundo hijo de Adán y Eva."],
  ["references", "Génesis 4:2"],
  ["aliases", ""],
  ["gender", "Masculino"],
  ["book", "Génesis"],
  ["epoch", "Época A"],
  ["jobs", "Pastor"],
  ["peoples", "Familia humana primitiva"],
  ["qualities", "Fe"],
  ["relation_type", ""],
  ["relation_detail", "ignorada"],
  ["status", "draft"],
  ["is_active", "on"],
];

describe("parseCharacterForm", () => {
  it("acepta un formulario válido y vacía la persona si no hay tipo de relación", () => {
    const result = parseCharacterForm(form(validEntries));
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.relationType).toBeNull();
      expect(result.data.relationDetail).toBeNull();
      expect(result.data.nameInfo).toBeNull();
      expect(result.data.isActive).toBe(true);
    }
  });

  it("exige la persona cuando hay tipo de relación", () => {
    const entries = validEntries.map(([k, v]): [string, string] =>
      k === "relation_type" ? [k, "Hermano de"] : k === "relation_detail" ? [k, ""] : [k, v],
    );
    const result = parseCharacterForm(form(entries));
    expect(result.success).toBe(false);
  });

  it("acepta como máximo 2 cualidades y al menos 1", () => {
    const three = [...validEntries, ["qualities", "Justicia"], ["qualities", "Valor"]] as Array<
      [string, string]
    >;
    expect(parseCharacterForm(form(three)).success).toBe(false);
    const none = validEntries.filter(([k]) => k !== "qualities");
    expect(parseCharacterForm(form(none)).success).toBe(false);
  });

  it("exige ocupación, pueblo y los campos de lista única", () => {
    for (const key of ["jobs", "peoples", "gender", "book", "epoch", "name", "description"]) {
      const entries = validEntries.filter(([k]) => k !== key);
      expect(parseCharacterForm(form(entries)).success, key).toBe(false);
    }
  });

  it("rechaza un estado desconocido", () => {
    const entries = validEntries.map(([k, v]): [string, string] =>
      k === "status" ? [k, "scheduled"] : [k, v],
    );
    expect(parseCharacterForm(form(entries)).success).toBe(false);
  });
});

describe("parseOptionForm", () => {
  it("requiere el valor y deja la forma femenina como null si está vacía", () => {
    const ok = parseOptionForm(
      form([
        ["value", " Pastor "],
        ["feminine_value", ""],
      ]),
    );
    expect(ok.success && ok.data).toEqual({ value: "Pastor", feminineValue: null });
    expect(parseOptionForm(form([["value", "  "]])).success).toBe(false);
  });
});
