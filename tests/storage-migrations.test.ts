import { describe, expect, it } from "vitest";
import {
  CURRENT_STORAGE_VERSION,
  STORAGE_MIGRATIONS,
  STORAGE_VERSION_KEY,
  isMigrationChainValid,
  runStorageMigrations,
  type MigrationStore,
  type StorageMigration,
} from "../src/lib/storage/migrations";

function memoryStore(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  const store: MigrationStore = {
    keys: (prefix) => [...data.keys()].filter((key) => key.startsWith(prefix)),
    get: (key) => data.get(key) ?? null,
    set: (key, value) => {
      data.set(key, value);
    },
    remove: (key) => {
      data.delete(key);
    },
  };
  return { store, data };
}

/** Ejemplo de migración 1 → 2: cambia el nombre de las claves de palabra. */
const renameWordKeys: StorageMigration = {
  from: 1,
  description: "renombra las partidas de palabra",
  migrate: (store) => {
    for (const key of store.keys("playwe:v1:word:")) {
      const value = store.get(key);
      if (value !== null) store.set(key.replace("playwe:v1:", "playwe:v2:"), value);
      store.remove(key);
    }
  },
};

/** Ejemplo de migración 2 → 3. */
const addFlag: StorageMigration = {
  from: 2,
  description: "añade una marca",
  migrate: (store) => store.set("playwe:v2:flag", "1"),
};

describe("cadena de migraciones", () => {
  it("la cadena real es válida", () => {
    expect(isMigrationChainValid(STORAGE_MIGRATIONS, CURRENT_STORAGE_VERSION)).toBe(true);
  });

  it("detecta huecos y migraciones de más o de menos", () => {
    expect(isMigrationChainValid([renameWordKeys, addFlag], 3)).toBe(true);
    expect(isMigrationChainValid([addFlag], 3)).toBe(false);
    expect(isMigrationChainValid([renameWordKeys], 3)).toBe(false);
    expect(isMigrationChainValid([renameWordKeys, addFlag], 2)).toBe(false);
  });
});

describe("runStorageMigrations", () => {
  it("sin marcador y en la versión actual, solo marca la versión", () => {
    const { store, data } = memoryStore({ "playwe:v1:word:2026-12-18": "{}" });
    expect(runStorageMigrations(store, [], 1)).toEqual({ status: "current", version: 1 });
    expect(data.get(STORAGE_VERSION_KEY)).toBe("1");
    expect(data.get("playwe:v1:word:2026-12-18")).toBe("{}");
  });

  it("con el marcador al día no cambia nada", () => {
    const { store, data } = memoryStore({ [STORAGE_VERSION_KEY]: "1", a: "x" });
    const before = new Map(data);
    expect(runStorageMigrations(store, [], 1).status).toBe("current");
    expect(data).toEqual(before);
  });

  it("no toca datos de una versión más nueva", () => {
    const { store, data } = memoryStore({ [STORAGE_VERSION_KEY]: "5", a: "x" });
    const before = new Map(data);
    expect(runStorageMigrations(store, [], 1)).toEqual({ status: "newer", version: 5 });
    expect(data).toEqual(before);
  });

  it("migra de la versión 1 a la 2", () => {
    const { store, data } = memoryStore({
      "playwe:v1:word:2026-12-18": "partida",
      "playwe:v1:character:2026-12-18": "otro",
    });
    expect(runStorageMigrations(store, [renameWordKeys], 2)).toEqual({
      status: "migrated",
      from: 1,
      to: 2,
    });
    expect(data.get("playwe:v2:word:2026-12-18")).toBe("partida");
    expect(data.has("playwe:v1:word:2026-12-18")).toBe(false);
    expect(data.get("playwe:v1:character:2026-12-18")).toBe("otro");
    expect(data.get(STORAGE_VERSION_KEY)).toBe("2");
  });

  it("aplica la cadena completa en orden", () => {
    const { store, data } = memoryStore({ "playwe:v1:word:2026-12-18": "partida" });
    expect(runStorageMigrations(store, [renameWordKeys, addFlag], 3)).toEqual({
      status: "migrated",
      from: 1,
      to: 3,
    });
    expect(data.get("playwe:v2:word:2026-12-18")).toBe("partida");
    expect(data.get("playwe:v2:flag")).toBe("1");
    expect(data.get(STORAGE_VERSION_KEY)).toBe("3");
  });

  it("parte de la versión guardada", () => {
    const { store, data } = memoryStore({ [STORAGE_VERSION_KEY]: "2" });
    expect(runStorageMigrations(store, [renameWordKeys, addFlag], 3)).toEqual({
      status: "migrated",
      from: 2,
      to: 3,
    });
    expect(data.get("playwe:v2:flag")).toBe("1");
  });

  it("si una migración falla, no se guarda ningún cambio", () => {
    const failing: StorageMigration = {
      from: 1,
      description: "falla a medias",
      migrate: (store) => {
        store.set("playwe:nuevo", "x");
        store.remove("playwe:v1:word:2026-12-18");
        throw new Error("fallo");
      },
    };
    const { store, data } = memoryStore({ "playwe:v1:word:2026-12-18": "partida" });
    const outcome = runStorageMigrations(store, [failing], 2);
    expect(outcome.status).toBe("failed");
    if (outcome.status === "failed") expect(outcome.at).toBe(1);
    expect(data.get("playwe:v1:word:2026-12-18")).toBe("partida");
    expect(data.has("playwe:nuevo")).toBe(false);
    expect(data.has(STORAGE_VERSION_KEY)).toBe(false);
  });

  it("si falta una migración de la cadena, falla sin cambios", () => {
    const { store, data } = memoryStore({ a: "x" });
    const outcome = runStorageMigrations(store, [], 2);
    expect(outcome.status).toBe("failed");
    expect(data.has(STORAGE_VERSION_KEY)).toBe(false);
  });

  it("dentro de una migración se ven los cambios pendientes", () => {
    let seenKeys: string[] = [];
    let seenOld: string | null = "sin leer";
    const peeking: StorageMigration = {
      from: 1,
      description: "lee lo que acaba de escribir",
      migrate: (store) => {
        store.set("playwe:v2:a", "1");
        store.remove("playwe:v1:old");
        seenKeys = store.keys("playwe:v2:");
        seenOld = store.get("playwe:v1:old");
      },
    };
    const { store } = memoryStore({ "playwe:v1:old": "x" });
    runStorageMigrations(store, [peeking], 2);
    expect(seenKeys).toEqual(["playwe:v2:a"]);
    expect(seenOld).toBeNull();
  });

  it("es idempotente: la segunda ejecución no cambia nada", () => {
    const { store, data } = memoryStore({ "playwe:v1:word:2026-12-18": "partida" });
    runStorageMigrations(store, [renameWordKeys], 2);
    const after = new Map(data);
    expect(runStorageMigrations(store, [renameWordKeys], 2).status).toBe("current");
    expect(data).toEqual(after);
  });

  it("un marcador dañado se trata como versión 1", () => {
    const { store, data } = memoryStore({
      [STORAGE_VERSION_KEY]: "abc",
      "playwe:v1:word:2026-12-18": "partida",
    });
    expect(runStorageMigrations(store, [renameWordKeys], 2).status).toBe("migrated");
    expect(data.get("playwe:v2:word:2026-12-18")).toBe("partida");
    expect(data.get(STORAGE_VERSION_KEY)).toBe("2");
  });
});
