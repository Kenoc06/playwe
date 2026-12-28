"use client";

import Link from "next/link";
import { useMemo } from "react";
import { STATUS_LABEL, StatusDot } from "@/components/calendar/StatusDot";
import { getGameMode } from "@/config/games";
import { useServerNow } from "@/hooks/use-server-now";
import { usePlayRecords } from "@/hooks/use-play-records";
import { getChallengeDate } from "@/lib/date/panama";
import { buildStreakSummary } from "@/modules/statistics";

export function TodayProgress() {
  const records = usePlayRecords();
  const now = useServerNow();
  const today = now === null ? null : getChallengeDate(now);

  const summary = useMemo(
    () => (records === null || today === null ? null : buildStreakSummary(records, today)),
    [records, today],
  );

  // Reserva el espacio mientras carga, para que la página no salte.
  if (summary === null) return <div aria-hidden className="min-h-24" />;

  return (
    <Link
      href="/estadisticas"
      className="border-line bg-surface shadow-hard flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-2xl border-2 px-4 py-3 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
    >
      <span className="flex flex-col">
        <span className="text-mute text-xs font-bold tracking-wide uppercase">Racha diaria</span>
        <span className="font-display text-3xl leading-none font-extrabold tabular-nums">
          {summary.current}{" "}
          <span className="text-base">{summary.current === 1 ? "día" : "días"}</span>
        </span>
      </span>

      <span className="flex flex-col gap-1.5">
        <span className="text-mute text-xs font-bold">
          Hoy: {summary.doneToday} de {summary.today.length} completados
        </span>
        <span className="flex flex-wrap gap-x-3 gap-y-1">
          {summary.today.map(({ mode, status }) => {
            const gameMode = getGameMode(mode);
            return (
              <span key={mode} className="flex items-center gap-1.5 text-xs font-bold">
                <StatusDot status={status} accent={gameMode.accent} />
                {gameMode.name}
                <span className="sr-only"> ({STATUS_LABEL[status]})</span>
              </span>
            );
          })}
        </span>
      </span>
    </Link>
  );
}
