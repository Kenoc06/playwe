/**
 * Migraciones del almacenamiento local (especificación, sección 11).
 *
 * La clave STORAGE_VERSION_KEY guarda la versión del formato de los datos. Antes del primer uso
 * del almacenamiento se aplican, en orden, las migraciones que falten hasta CURRENT_STORAGE_VERSION.
 *
 * Para cambiar el formato de lo que se guarda:
 * 1. Añade una migración al final de STORAGE_MIGRATIONS con `from` igual a la versión actual.
 * 2. Sube CURRENT_STORAGE_VERSION en una unidad.
 * 3. Escribe su prueba en tests/storage-migrations.test.ts y actualiza docs/local-storage.md.
 *
 * Reglas de cada migración:
 * - Debe poder ejecutarse dos veces sin dañar los datos (idempotente).
 * - Solo usa el `store` que recibe, no `localStorage` directamente.
 * - Si lanza un error, no se guarda ningún cambio y la versión no avanza.
 */

export const STORAGE_VERSION_KEY = "playwe:storage-version";

/** Versión actual del formato de los datos guardados. */
export const CURRENT_STORAGE_VERSION = 1;

export interface MigrationStore {
  keys(prefix: string): string[];
  get(key: string): string | null;
  set(key: string, value: string): void;
  remove(key: string): void;
}

export type StorageMigration = {
  /** Versión de la que parte; deja los datos en la versión `from + 1`. */
  from: number;
  description: string;
  migrate: (store: MigrationStore) => void;
};

/** Migraciones registradas, en orden. Aún no hay ninguna: el formato actual es la versión 1. */
export const STORAGE_MIGRATIONS: readonly StorageMigration[] = [];

export type MigrationOutcome =
  /** Los datos ya estaban en la versión actual. */
  | { status: "current"; version: number }
  | { status: "migrated"; from: number; to: number }
  /** Los datos son de una versión más nueva que esta aplicación: no se tocan. */
  | { status: "newer"; version: number }
  | { status: "failed"; at: number; error: unknown };

/** Comprueba que las migraciones forman una cadena sin huecos: 1→2, 2→3… hasta la versión actual. */
export function isMigrationChainValid(
  migrations: readonly StorageMigration[],
  current: number,
): boolean {
  if (migrations.length !== current - 1) return false;
  return migrations.every((migration, index) => migration.from === index + 1);
}

/** Sin marcador, o con un marcador dañado, se asume la versión 1. */
function parseVersion(raw: string | null): number {
  if (raw === null) return 1;
  const value = Number(raw);
  return Number.isInteger(value) && value >= 1 ? value : 1;
}

/** Acumula los cambios en memoria; solo se escriben si toda la cadena termina bien. */
function createBufferedStore(base: MigrationStore): MigrationStore & { commit(): void } {
  const pending = new Map<string, string | null>();

  return {
    keys(prefix) {
      const keys = new Set(base.keys(prefix));
      for (const [key, value] of pending) {
        if (!key.startsWith(prefix)) continue;
        if (value === null) keys.delete(key);
        else keys.add(key);
      }
      return [...keys];
    },
    get(key) {
      return pending.has(key) ? (pending.get(key) ?? null) : base.get(key);
    },
    set(key, value) {
      pending.set(key, value);
    },
    remove(key) {
      pending.set(key, null);
    },
    commit() {
      for (const [key, value] of pending) {
        if (value === null) base.remove(key);
        else base.set(key, value);
      }
    },
  };
}

export function runStorageMigrations(
  store: MigrationStore,
  migrations: readonly StorageMigration[] = STORAGE_MIGRATIONS,
  current: number = CURRENT_STORAGE_VERSION,
): MigrationOutcome {
  const raw = store.get(STORAGE_VERSION_KEY);
  const stored = parseVersion(raw);

  if (stored > current) return { status: "newer", version: stored };

  if (stored === current) {
    if (raw !== String(current)) store.set(STORAGE_VERSION_KEY, String(current));
    return { status: "current", version: current };
  }

  const buffered = createBufferedStore(store);
  let version = stored;
  try {
    while (version < current) {
      const migration = migrations.find((item) => item.from === version);
      if (!migration) throw new Error(`Falta la migración desde la versión ${version}`);
      migration.migrate(buffered);
      version += 1;
    }
  } catch (error) {
    return { status: "failed", at: version, error };
  }

  // El marcador se escribe al final: si algo se interrumpe antes, la migración se repite.
  buffered.set(STORAGE_VERSION_KEY, String(current));
  buffered.commit();
  return { status: "migrated", from: stored, to: current };
}
