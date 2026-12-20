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
