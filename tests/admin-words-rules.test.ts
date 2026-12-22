import { describe, expect, it } from "vitest";
import {
  assignBlockReason,
  deleteBlockReason,
  difficultyForLength,
  effectiveStatus,
  firstFreeDate,
  unassignBlockReason,
  wordChangeBlockReason,
  wordTextLockReason,
} from "@/modules/admin/words";
import { parseWordForm } from "@/schemas/admin-word";

const TODAY = "2026-12-21";

function form(values: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

describe("dificultad por longitud", () => {
  it("1-6 fácil, 7-9 media, 10-12 difícil", () => {
    expect(difficultyForLength(4)).toBe("Facil");
    expect(difficultyForLength(6)).toBe("Facil");
    expect(difficultyForLength(7)).toBe("Media");
    expect(difficultyForLength(9)).toBe("Media");
    expect(difficultyForLength(10)).toBe("Dificil");
    expect(difficultyForLength(12)).toBe("Dificil");
  });
});

describe("estado efectivo", () => {
  it("sin fecha usa el estado guardado", () => {
    expect(effectiveStatus("draft", null, TODAY)).toBe("draft");
    expect(effectiveStatus("reviewed", null, TODAY)).toBe("reviewed");
  });
  it("fecha futura es programada; hoy o antes es publicada", () => {
    expect(effectiveStatus("reviewed", "2026-12-22", TODAY)).toBe("scheduled");
    expect(effectiveStatus("reviewed", TODAY, TODAY)).toBe("published");
    expect(effectiveStatus("reviewed", "2026-12-01", TODAY)).toBe("published");
  });
});

describe("primer día libre", () => {
  it("propone hoy si está libre", () => {
    expect(firstFreeDate(new Set(), TODAY)).toBe(TODAY);
  });
  it("salta los días ocupados, incluso al cambiar de mes", () => {
    expect(firstFreeDate(new Set(["2026-12-21", "2026-12-22"]), TODAY)).toBe("2026-12-23");
    expect(firstFreeDate(new Set(["2026-12-31"]), "2026-12-31")).toBe("2027-01-01");
  });
});

describe("programar", () => {
  const base = {
    status: "reviewed" as const,
    isActive: true,
    assignedDate: null,
    targetDate: "2026-12-25",
    takenBy: null,
    today: TODAY,
  };
  it("permite una palabra revisada y activa en fecha libre", () => {
    expect(assignBlockReason(base)).toBeNull();
    expect(assignBlockReason({ ...base, targetDate: TODAY })).toBeNull();
  });
  it("rechaza fechas pasadas", () => {
    expect(assignBlockReason({ ...base, targetDate: "2026-12-20" })).not.toBeNull();
  });
  it("rechaza borradores y palabras desactivadas", () => {
    expect(assignBlockReason({ ...base, status: "draft" })).not.toBeNull();
    expect(assignBlockReason({ ...base, isActive: false })).not.toBeNull();
  });
  it("rechaza una fecha ocupada y una palabra ya asignada", () => {
    expect(assignBlockReason({ ...base, takenBy: "ARCA" })).toContain("ARCA");
    expect(assignBlockReason({ ...base, assignedDate: "2026-12-30" })).not.toBeNull();
  });
});

describe("quitar fecha y eliminar", () => {
  it("solo se quita una asignación futura", () => {
    expect(unassignBlockReason(null, TODAY)).not.toBeNull();
    expect(unassignBlockReason(TODAY, TODAY)).not.toBeNull();
    expect(unassignBlockReason("2026-12-22", TODAY)).toBeNull();
  });
  it("solo se elimina una palabra sin fecha", () => {
    expect(deleteBlockReason(null, TODAY)).toBeNull();
    expect(deleteBlockReason("2026-12-22", TODAY)).not.toBeNull();
    expect(deleteBlockReason("2026-12-01", TODAY)).not.toBeNull();
  });
});

describe("cambios sobre palabras publicadas o asignadas", () => {
  const next = { word: "ARCA", status: "reviewed" as const, isActive: true };
  it("el texto de una palabra publicada no cambia", () => {
    expect(wordTextLockReason("2026-12-01", TODAY)).not.toBeNull();
    expect(wordTextLockReason("2026-12-30", TODAY)).toBeNull();
    expect(
      wordChangeBlockReason(
        { word: "ARCA", assignedDate: "2026-12-01" },
        { ...next, word: "ARCAS" },
        TODAY,
      ),
    ).not.toBeNull();
  });
  it("una palabra asignada no vuelve a borrador", () => {
    expect(
      wordChangeBlockReason(
        { word: "ARCA", assignedDate: "2026-12-30" },
        { ...next, status: "draft" },
        TODAY,
      ),
    ).not.toBeNull();
  });
  it("una palabra publicada no se desactiva, una futura sí", () => {
    expect(
      wordChangeBlockReason(
        { word: "ARCA", assignedDate: "2026-12-01" },
        { ...next, isActive: false },
        TODAY,
      ),
    ).not.toBeNull();
    expect(
      wordChangeBlockReason(
        { word: "ARCA", assignedDate: "2026-12-30" },
        { ...next, isActive: false },
        TODAY,
      ),
    ).toBeNull();
  });
  it("editar solo la pista de una publicada está permitido", () => {
    expect(
      wordChangeBlockReason({ word: "ARCA", assignedDate: "2026-12-01" }, next, TODAY),
    ).toBeNull();
  });
});

describe("formulario de palabra", () => {
  const valid = {
    word: "arca",
    hint: "Pista",
    meaning: "",
    category: "",
    status: "draft",
    is_active: "on",
  };

  it("pasa a mayúsculas y vacíos a null", () => {
    const result = parseWordForm(form(valid));
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.word).toBe("ARCA");
      expect(result.data.meaning).toBeNull();
      expect(result.data.category).toBeNull();
      expect(result.data.isActive).toBe(true);
    }
  });
  it("acepta la Ñ", () => {
    const result = parseWordForm(form({ ...valid, word: "cizaña" }));
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.word).toBe("CIZAÑA");
  });
  it("rechaza tildes, espacios, números y longitudes incorrectas", () => {
    for (const word of ["ÁRBOL", "dos palabras", "ARCA1", "ab", "ABCDEFGHIJKLM"]) {
      expect(parseWordForm(form({ ...valid, word })).success).toBe(false);
    }
  });
  it("exige pista y un estado válido", () => {
    expect(parseWordForm(form({ ...valid, hint: "  " })).success).toBe(false);
    expect(parseWordForm(form({ ...valid, status: "published" })).success).toBe(false);
  });
});
