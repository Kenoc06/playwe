import { useMemo, useSyncExternalStore } from "react";
import { listKeys, readRaw, subscribeToStore } from "@/lib/storage/local-store";
import {
  collectRecords,
  decodeRecords,
  encodeRecords,
  type PlayRecord,
} from "@/modules/statistics";

const SERVER_SNAPSHOT = "";

function getSnapshot(): string {
  return encodeRecords(collectRecords({ listKeys, read: readRaw }));
}

/** Desafíos terminados guardados en este navegador. null mientras se carga. */
export function usePlayRecords(): PlayRecord[] | null {
  const snapshot = useSyncExternalStore(subscribeToStore, getSnapshot, () => SERVER_SNAPSHOT);
  return useMemo(
    () => (snapshot === SERVER_SNAPSHOT ? null : decodeRecords(snapshot)),
    [snapshot],
  );
}