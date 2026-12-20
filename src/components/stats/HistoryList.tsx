import { STATUS_BADGE_CLASS, STATUS_LABEL } from "@/components/calendar/StatusDot";
import { getGameMode } from "@/config/games";
import { formatChallengeDateLabel, formatElapsed } from "@/lib/date/format";
import { countsForStreak, type PlayRecord } from "@/modules/statistics";
import { cn } from "@/utils/cn";

export function HistoryList({ records }: { records: readonly PlayRecord[] }) {
  if (records.length === 0) return null;

  return (
    <section aria-labelledby="stats-history" className="flex flex-col gap-2">
      <h2 id="stats-history" className="font-display text-xl font-extrabold">
        Historial reciente
      </h2>
      <ul className="grid gap-2">
        {records.map((record) => {
          const status = record.result === "won" ? "done" : "lost";
          const details = [
            record.attempts === null
              ? null
              : `${record.attempts} ${record.attempts === 1 ? "intento" : "intentos"}`,
            record.timeMs === null ? null : formatElapsed(record.timeMs),
            record.result === "won" && !countsForStreak(record) ? "no suma a la racha" : null,
          ]
            .filter(Boolean)
            .join(" · ");

          return (
            <li
              key={`${record.mode}-${record.date}`}
              className="border-line bg-surface shadow-hard flex items-center justify-between gap-3 rounded-xl border-2 px-4 py-3"
            >
              <span className="flex min-w-0 flex-col">
                <span className="font-bold">{getGameMode(record.mode).name}</span>
                <span className="text-mute text-sm">{formatChallengeDateLabel(record.date)}</span>
                {details ? <span className="text-mute text-sm">{details}</span> : null}
              </span>
              <span
                className={cn(
                  "shrink-0 rounded-full px-2.5 py-1 text-xs font-bold",
                  STATUS_BADGE_CLASS[status],
                )}
              >
                {STATUS_LABEL[status]}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
