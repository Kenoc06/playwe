import { runStorageMigrations, type MigrationStore } from "./migrations";
const cache = new Map<string, string | null>();
const listeners = new Set<() => void>();
let storageAvailable: boolean | null = null;

function getStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

let migrationsDone = false;

function toMigrationStore(storage: Storage): MigrationStore {
  return {
    keys(prefix) {
      const keys: string[] = [];
      for (let index = 0; index < storage.length; index += 1) {
        const key = storage.key(index);
        if (key !== null && key.startsWith(prefix)) keys.push(key);
      }
      return keys;
    },
    get: (key) => storage.getItem(key),
    set: (key, value) => storage.setItem(key, value),
    remove: (key) => storage.removeItem(key),
  };
}

/** Antes del primer uso, deja los datos guardados en la versión actual del formato. */
function migrateStorageOnce(): void {
  if (migrationsDone) return;
  migrationsDone = true;
  const storage = getStorage();
  if (!storage) return;
  try {
    const outcome = runStorageMigrations(toMigrationStore(storage));
    if (outcome.status === "failed") {
      console.warn("Playwe: no se pudo migrar el almacenamiento local", outcome.error);
    }
  } catch {
    // Un fallo del almacenamiento nunca debe impedir jugar.
  }
  cache.clear();
}

/** El modo privado o los bloqueos del navegador pueden impedir guardar datos. */
export function isStorageAvailable(): boolean {
  if (storageAvailable === null) {
    try {
      const storage = getStorage();
      if (!storage) {
        storageAvailable = false;
      } else {
        storage.setItem("playwe:probe", "1");
        storage.removeItem("playwe:probe");
        storageAvailable = true;
      }
    } catch {
      storageAvailable = false;
    }
  }
  return storageAvailable;
}

/** Lee un valor. Si el navegador no guarda datos, se usa la memoria de la sesión. */
export function readRaw(key: string): string | null {
  migrateStorageOnce();
  if (cache.has(key)) return cache.get(key) ?? null;
  let value: string | null = null;
  try {
    value = getStorage()?.getItem(key) ?? null;
  } catch {
    value = null;
  }
  cache.set(key, value);
  return value;
}

/** Devuelve false si no pudo persistir (la app sigue funcionando en memoria). */
export function writeRaw(key: string, value: string): boolean {
  migrateStorageOnce();
  cache.set(key, value);
  let persisted = false;
  try {
    const storage = getStorage();
    if (storage) {
      storage.setItem(key, value);
      persisted = true;
    }
  } catch {
    persisted = false;
  }
  listeners.forEach((listener) => listener());
  return persisted;
}

export function subscribeToStore(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === null) cache.clear();
    else cache.delete(event.key);
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Claves guardadas que empiezan con un prefijo (navegador y memoria de la sesión). */
export function listKeys(prefix: string): string[] {
  migrateStorageOnce();
  const keys = new Set<string>();
  try {
    const storage = getStorage();
    if (storage) {
      for (let index = 0; index < storage.length; index += 1) {
        const key = storage.key(index);
        if (key !== null && key.startsWith(prefix)) keys.add(key);
      }
    }
  } catch {
    // Sin acceso al almacenamiento: solo cuenta lo que está en memoria.
  }
  for (const [key, value] of cache) {
    if (value !== null && key.startsWith(prefix)) keys.add(key);
  }
  return [...keys];
}
