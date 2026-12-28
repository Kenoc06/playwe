import { useEffect, useEffectEvent } from "react";
import { readRaw, writeRaw } from "@/lib/storage/local-store";
import { resumedStart } from "@/lib/time/active-time";

/** Hace que el cronómetro de una partida cuente solo mientras el sitio está a la vista. */
export function useActiveTime(
  storageKey: string,
  running: boolean,
  onShift: (move: (startedAt: number) => number) => void,
): void {
  const mark = useEffectEvent(() => {
    const seenKey = `playwe:seen:${storageKey}`;
    const now = Date.now();
    const saved = Number(readRaw(seenKey));
    const lastSeen = saved > 0 ? saved : null;
    writeRaw(seenKey, String(now));
    onShift((startedAt) => resumedStart(startedAt, lastSeen, now));
  });

  useEffect(() => {
    if (!running) return;
    const onChange = () => mark();
    const beat = () => {
      if (document.visibilityState === "visible") mark();
    };
    mark();
    const id = setInterval(beat, 1000);
    document.addEventListener("visibilitychange", onChange);
    window.addEventListener("pagehide", onChange);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onChange);
      window.removeEventListener("pagehide", onChange);
      mark();
    };
  }, [running, storageKey]);
}
