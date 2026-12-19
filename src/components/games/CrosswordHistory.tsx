"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { formatChallengeDateLabel } from "@/lib/date/format";
import { readRaw, subscribeToStore } from "@/lib/storage/local-store";
import { progressStorageKey, summarizeProgress } from "@/modules/crossword-game/progress";

const MAX_ITEMS = 30;

const STATUS_LABEL = { done: "Completado", started: "En curso", new: "Pendiente" } as const;
const STATUS_CLASS = {
  done: "bg-correct text-on-accent",
  started: "bg-present text-on-accent",
  new: "bg-surface-2 text-ink",
} as const;

export function CrosswordHistory({
  dates,
  today,
  currentDate,
}: {
  dates: readonly string[];
  today: string;
  currentDate: string;
}) {
  const visible = useMemo(
    () => dates.filter((date) => date !== currentDate).slice(0, MAX_ITEMS),
    [dates, currentDate],
  );

  // Una sola cadena estable: cambia solo si cambia el estado de alguna fecha.
  const snapshot = useSyncExternalStore(
    subscribeToStore,
    () => visible.map((date) => summarizeProgress(readRaw(progressStorageKey(date)))).join(","),
    () => "",
  );
  const codes = snapshot === "" ? [] : snapshot.split(",");

  if (visible.length === 0) return null;

  return (
    <section className="mx-auto mt-10 w-full max-w-2xl">
      <h2 className="font-display text-xl font-extrabold">Crucigramas anteriores</h2>
      <p className="text-mute mb-3 text-sm">Jugar fechas anteriores no cambia tu racha.</p>
      <ul className="grid gap-2">
        {visible.map((date, index) => {
          const code = codes[index];
          const status = code === "done" || code === "started" ? code : "new";
          return (
            <li key={date}>
              <Link
                href={date === today ? "/crucigrama" : `/crucigrama/${date}`}
                className="border-line bg-surface shadow-hard flex items-center justify-between gap-3 rounded-xl border-2 px-4 py-3 font-bold active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
              >
                <span>
                  {formatChallengeDateLabel(date)}
                  {date === today ? " (hoy)" : ""}
                </span>
                <span className={`rounded-full px-2.5 py-1 text-xs ${STATUS_CLASS[status]}`}>
                  {STATUS_LABEL[status]}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
