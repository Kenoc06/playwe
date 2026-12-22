import Link from "next/link";
import type { GameMode } from "@/config/games";
import { formatChallengeDateLabel } from "@/lib/date/format";
import type { DayStatus } from "@/modules/calendar/status";
import { cn } from "@/utils/cn";
import { ACCENT_BG, STATUS_BADGE_CLASS, STATUS_LABEL } from "./StatusDot";

const ACTION_LABEL: Record<DayStatus, string> = {
  new: "Jugar",
  started: "Continuar",
  done: "Ver",
  lost: "Ver",
};

export type DayRow = {
  mode: GameMode;
  /** null = ese modo no tiene desafío publicado en la fecha. */
  status: DayStatus | null;
};

export function CalendarDayPanel({
  date,
  today,
  rows,
}: {
  date: string;
  today: string;
  rows: readonly DayRow[];
}) {
  const isToday = date === today;
  const anyAvailable = rows.some((row) => row.status !== null);

  return (
    <section aria-live="polite" className="flex flex-col gap-3">
      <div>
        <h2 className="font-display text-xl font-extrabold">
          {formatChallengeDateLabel(date)}
          {isToday ? " (hoy)" : ""}
        </h2>
        {isToday ? null : (
          <p className="text-mute text-sm">Jugar fechas anteriores no cambia tu racha.</p>
        )}
      </div>

      {anyAvailable ? (
        <ul className="grid grid-cols-1 gap-2">
          {rows.map(({ mode, status }) => (
            <li
              key={mode.id}
              className="border-line bg-surface shadow-hard flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-xl border-2 px-4 py-3"
            >
              <span className="flex items-center gap-2 font-bold">
                <span
                  className={cn(
                    "border-line size-3 shrink-0 rounded-full border-[1.5px]",
                    ACCENT_BG[mode.accent],
                  )}
                />
                <span>{mode.name}</span>
              </span>
              {status === null ? (
                <span className="text-mute ml-auto text-sm font-bold">Sin desafío</span>
              ) : (
                <span className="ml-auto flex shrink-0 items-center gap-2">
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 text-xs font-bold",
                      STATUS_BADGE_CLASS[status],
                    )}
                  >
                    {STATUS_LABEL[status]}
                  </span>
                  <Link
                    href={isToday ? mode.href : `${mode.href}/${date}`}
                    className="border-line bg-surface shadow-hard rounded-xl border-2 px-3 py-2 text-sm font-bold active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                  >
                    {ACTION_LABEL[status]}
                  </Link>
                </span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-mute">
          {isToday
            ? "Aún no hay desafíos para hoy. Vuelve más tarde."
            : "No hay desafíos publicados en esa fecha."}
        </p>
      )}
    </section>
  );
}
