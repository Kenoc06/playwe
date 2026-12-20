import { STATUS_LABEL, StatusDot } from "@/components/calendar/StatusDot";
import { getGameMode } from "@/config/games";
import { formatChallengeDateLabel } from "@/lib/date/format";
import type { StreakSummary } from "@/modules/statistics";

export function StreakCard({ summary }: { summary: StreakSummary }) {
  return (
    <section
      aria-label="Racha diaria"
      className="border-line bg-surface shadow-hard flex flex-col gap-4 rounded-2xl border-2 p-4"
    >
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-mute text-xs font-bold tracking-wide uppercase">Racha actual</p>
          <p className="font-display text-5xl leading-none font-extrabold tabular-nums">
            {summary.current}
          </p>
          <p className="text-mute text-sm font-bold">{summary.current === 1 ? "día" : "días"}</p>
        </div>
        <div className="text-right">
          <p className="text-mute text-xs font-bold tracking-wide uppercase">Mejor racha</p>
          <p className="font-display text-3xl leading-none font-extrabold tabular-nums">
            {summary.best}
          </p>
          <p className="text-mute text-sm font-bold">{summary.best === 1 ? "día" : "días"}</p>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-sm font-bold">
          Hoy: {summary.doneToday} de {summary.today.length} completados
        </p>
        <ul className="flex flex-wrap gap-x-4 gap-y-1">
          {summary.today.map(({ mode, status }) => {
            const gameMode = getGameMode(mode);
            return (
              <li key={mode} className="flex items-center gap-1.5 text-xs font-bold">
                <StatusDot status={status} accent={gameMode.accent} />
                {gameMode.name}
                <span className="sr-only"> ({STATUS_LABEL[status]})</span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="text-mute flex flex-col gap-1 text-xs">
        <p>
          Para sumar un día debes ganar los tres desafíos de ese mismo día. Los desafíos de fechas
          anteriores no cuentan para la racha.
        </p>
        {summary.lastCompleted ? (
          <p className="font-bold">
            Último día completo: {formatChallengeDateLabel(summary.lastCompleted)}
          </p>
        ) : null}
      </div>
    </section>
  );
}
