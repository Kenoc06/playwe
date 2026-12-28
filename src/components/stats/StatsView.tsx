"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { primaryButtonClass } from "@/components/shared/styles";
import { GAME_MODES } from "@/config/games";
import { useServerNow } from "@/hooks/use-server-now";
import { usePlayRecords } from "@/hooks/use-play-records";
import { getChallengeDate } from "@/lib/date/panama";
import { isStorageAvailable } from "@/lib/storage/local-store";
import {
  buildStreakSummary,
  computeModeStats,
  recentHistory,
  winStreaks,
  wordAttemptsDistribution,
} from "@/modules/statistics";
import { AttemptsChart } from "./AttemptsChart";
import { HistoryList } from "./HistoryList";
import { ModeStatsCard } from "./ModeStatsCard";
import { StreakCard } from "./StreakCard";

const noopSubscribe = () => () => {};
const HISTORY_LIMIT = 30;

export function StatsView() {
  const records = usePlayRecords();
  const now = useServerNow();
  const canSave = useSyncExternalStore(noopSubscribe, isStorageAvailable, () => true);
  const today = now === null ? null : getChallengeDate(now);

  const model = useMemo(() => {
    if (records === null || today === null) return null;
    return {
      isEmpty: records.length === 0,
      summary: buildStreakSummary(records, today),
      stats: GAME_MODES.map((mode) => ({ mode, stats: computeModeStats(records, mode.id) })),
      distribution: wordAttemptsDistribution(records),
      wordStreaks: winStreaks(records, "word"),
      history: recentHistory(records, HISTORY_LIMIT),
    };
  }, [records, today]);

  if (model === null) {
    return (
      <p role="status" className="text-mute pt-10 text-center font-bold">
        Cargando estadísticas…
      </p>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5 pt-3 md:pt-6">
      <div>
        <h1 className="font-display text-[26px] leading-tight font-extrabold md:text-4xl">
          Estadísticas
        </h1>
        <p className="text-mute text-sm font-medium">
          Se guardan solo en este navegador: si borras sus datos o cambias de dispositivo, se
          pierden.
        </p>
      </div>

      {canSave ? null : (
        <p
          role="note"
          className="border-line bg-c3 text-on-accent rounded-xl border-2 px-3 py-2 text-sm font-medium"
        >
          Tu navegador no permite guardar el progreso: tus estadísticas se perderán al cerrar la
          página.
        </p>
      )}

      <StreakCard summary={model.summary} />

      {model.isEmpty ? (
        <div className="flex flex-col items-start gap-3">
          <p className="text-mute">Aún no has terminado ningún desafío en este navegador.</p>
          <Link href="/" className={primaryButtonClass}>
            Jugar ahora
          </Link>
        </div>
      ) : null}

      {model.stats.map(({ mode, stats }) =>
        mode.id === "word" ? (
          <ModeStatsCard key={mode.id} mode={mode} stats={stats} winStreaks={model.wordStreaks}>
            <AttemptsChart rows={model.distribution.rows} losses={model.distribution.losses} />
          </ModeStatsCard>
        ) : (
          <ModeStatsCard key={mode.id} mode={mode} stats={stats} />
        ),
      )}

      <HistoryList records={model.history} />
    </div>
  );
}
