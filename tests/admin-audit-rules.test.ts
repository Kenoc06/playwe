import { describe, expect, it } from "vitest";
import {
  describeValue,
  diffChanges,
  isAuditOperation,
  isAuditTable,
  recordName,
  summarizeAudit,
  type AuditRow,
} from "@/modules/admin/audit";

function row(partial: Partial<AuditRow>): AuditRow {
  return {
    id: 1,
    createdAt: "2026-12-22T15:00:00Z",
    actor: "admin@example.com",
    tableName: "words",
    recordId: "1",
    operation: "update",
    oldData: null,
    newData: null,
    ...partial,
  };
}

describe("diffChanges", () => {
  it("en una modificación muestra solo lo que cambió", () => {
    const changes = diffChanges(
      { word: "DAVID", hint: "Rey", updated_at: "1" },
      { word: "DAVID", hint: "Rey de Israel", updated_at: "2" },
    );
    expect(changes).toEqual([
      { field: "hint", label: "Pista", before: "Rey", after: "Rey de Israel" },
    ]);
  });

  it("ignora id, created_at y updated_at", () => {
    const changes = diffChanges(
      { id: "1", created_at: "a", updated_at: "a", word: "A" },
      { id: "1", created_at: "b", updated_at: "b", word: "A" },
    );
    expect(changes).toEqual([]);
  });

  it("en una creación solo hay valor posterior", () => {
    const changes = diffChanges(null, { id: "1", word: "ARCA", is_active: true });
    expect(changes).toEqual([
      { field: "is_active", label: "Activo", before: null, after: "Sí" },
      { field: "word", label: "Palabra", before: null, after: "ARCA" },
    ]);
  });

  it("en una eliminación solo hay valor anterior", () => {
    const changes = diffChanges({ display_name: "Ana", attempts: 3 }, null);
    expect(changes).toEqual([
      { field: "attempts", label: "Intentos", before: "3", after: null },
      { field: "display_name", label: "Nombre público", before: "Ana", after: null },
    ]);
  });
});

describe("describeValue", () => {
  it("muestra vacío, sí y no", () => {
    expect(describeValue(null)).toBe("(vacío)");
    expect(describeValue("")).toBe("(vacío)");
    expect(describeValue(true)).toBe("Sí");
    expect(describeValue(false)).toBe("No");
  });

  it("recorta los textos largos", () => {
    const text = describeValue("x".repeat(500));
    expect(text).toHaveLength(121);
    expect(text.endsWith("…")).toBe(true);
  });
});

describe("recordName y summarizeAudit", () => {
  it("toma el nombre del dato nuevo o, si se eliminó, del anterior", () => {
    expect(recordName({ oldData: null, newData: { word: "DAVID" } })).toBe("DAVID");
    expect(recordName({ oldData: { display_name: "Ana" }, newData: null })).toBe("Ana");
    expect(recordName({ oldData: null, newData: { word: "  " } })).toBeNull();
    expect(recordName({ oldData: null, newData: null })).toBeNull();
  });

  it("resume la operación con el nombre", () => {
    expect(summarizeAudit(row({ newData: { word: "DAVID" } }))).toBe("Modificó la palabra «DAVID»");
    expect(
      summarizeAudit(
        row({
          tableName: "leaderboard_entries",
          operation: "delete",
          oldData: { display_name: "Ana" },
        }),
      ),
    ).toBe("Eliminó el resultado del ranking «Ana»");
  });

  it("funciona con tablas desconocidas y sin nombre", () => {
    expect(summarizeAudit(row({ tableName: "otra", operation: "insert" }))).toBe("Creó otra");
  });
});

describe("filtros", () => {
  it("solo acepta tablas y operaciones conocidas", () => {
    expect(isAuditTable("words")).toBe(true);
    expect(isAuditTable("admin_audit_log")).toBe(false);
    expect(isAuditOperation("delete")).toBe(true);
    expect(isAuditOperation("truncate")).toBe(false);
  });
});
