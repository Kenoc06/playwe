import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void): () => void {
  const id = setInterval(onChange, 500);
  return () => clearInterval(id);
}

function getSecond(): number {
  return Math.floor(Date.now() / 1000);
}

function getServerSecond(): null {
  return null;
}

/** Hora actual, al segundo. Es null en el servidor, para no congelar la fecha en el build. */
export function useNow(): Date | null {
  const second = useSyncExternalStore<number | null>(subscribe, getSecond, getServerSecond);
  return second === null ? null : new Date(second * 1000);
}
