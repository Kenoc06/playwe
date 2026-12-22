"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { ArrowLeftIcon } from "@/components/shared/icons";
import { iconButtonClass } from "@/components/shared/styles";
import { GAME_MODES, type GameModeId } from "@/config/games";
import { formatChallengeDateLabel } from "@/lib/date/format";
import { isStorageAvailable, readRaw, subscribeToStore } from "@/lib/storage/local-store";
import {
  WEEKDAY_LABELS,
  buildMonthGrid,
  formatMonthLabel,
  monthOf,
  shiftMonth,
} from "@/modules/calendar/month";
import {
  NO_CHALLENGE,
  decodeStatus,
  encodeStatus,
  modeStorageKey,
  summarizeModeStatus,
  type DayStatus,
  type ModeDates,
} from "@/modules/calendar/status";
import { cn } from "@/utils/cn";
import { CalendarDayPanel } from "./CalendarDayPanel";
import { ACCENT_BG, STATUS_LABEL, StatusDot } from "./StatusDot";

const LEGEND_STATUSES = ["new", "started", "done", "lost"] as const;
const noopSubscribe = () => () => {};

export function CalendarView({ today, dates }: { today: string; dates: ModeDates }) {
  const available = useMemo(
    () =>
      Object.fromEntries(GAME_MODES.map((mode) => [mode.id, new Set(dates[mode.id])])) as Record<
        GameModeId,
        Set<string>
      >,
    [dates],
  );

  const earliestMonth = useMemo(() => {
    const all = GAME_MODES.flatMap((mode) => [...dates[mode.id]]).sort();
    return all.length > 0 ? monthOf(all[0]) : monthOf(today);
  }, [dates, today]);
  const latestMonth = monthOf(today);

  const canSave = useSyncExternalStore(noopSubscribe, isStorageAvailable, () => true);
  const [month, setMonth] = useState(latestMonth);
  const [selected, setSelected] = useState(today);

  const cells = useMemo(() => buildMonthGrid(month), [month]);
  const visibleDates = useMemo(() => {
    const days = cells.filter((cell): cell is string => cell !== null);
    return days.includes(selected) ? days : [...days, selected];
  }, [cells, selected]);

  // Una sola cadena estable: cambia solo si cambia el estado de alguna fecha visible.
  const snapshot = useSyncExternalStore(
    subscribeToStore,
    () =>
      visibleDates
        .map((date) =>
          GAME_MODES.map((mode) =>
            available[mode.id].has(date)
              ? encodeStatus(summarizeModeStatus(mode.id, readRaw(modeStorageKey(mode.id, date))))
              : NO_CHALLENGE,
          ).join(""),
        )
        .join(","),
    () => "",
  );

  const codes = useMemo(() => {
    const map = new Map<string, string>();
    if (snapshot === "") return map;
    snapshot.split(",").forEach((code, index) => map.set(visibleDates[index], code));
    return map;
  }, [snapshot, visibleDates]);

  /** null = ese modo no tiene desafío en esa fecha. */
  function statusOf(date: string, modeIndex: number): DayStatus | null {
    if (!available[GAME_MODES[modeIndex].id].has(date)) return null;
    return decodeStatus(codes.get(date)?.[modeIndex]) ?? "new";
  }

  const canGoBack = month > earliestMonth;
  const canGoForward = month < latestMonth;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4 pt-3 md:pt-6">
      <div>
        <h1 className="font-display text-[26px] leading-tight font-extrabold md:text-4xl">
          Calendario
        </h1>
        <p className="text-mute text-sm font-medium">
          Vuelve a jugar los desafíos de días anteriores.
        </p>
      </div>
      {canSave ? null : (
        <p
          role="note"
          className="border-line bg-c3 text-on-accent rounded-xl border-2 px-3 py-2 text-sm font-medium"
        >
          Tu navegador no permite guardar el progreso: el calendario no recordará lo que completes.
        </p>
      )}

      <section
        aria-label="Calendario"
        className="border-line bg-surface shadow-hard flex flex-col gap-3 rounded-2xl border-2 p-2 sm:p-3"
      >
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            aria-label="Mes anterior"
            disabled={!canGoBack}
            onClick={() => setMonth(shiftMonth(month, -1))}
            className={cn(iconButtonClass, "disabled:opacity-40 disabled:shadow-none")}
          >
            <ArrowLeftIcon size={20} />
          </button>
          <h2 aria-live="polite" className="font-display text-lg font-extrabold">
            {formatMonthLabel(month)}
          </h2>
          <button
            type="button"
            aria-label="Mes siguiente"
            disabled={!canGoForward}
            onClick={() => setMonth(shiftMonth(month, 1))}
            className={cn(iconButtonClass, "disabled:opacity-40 disabled:shadow-none")}
          >
            <ArrowLeftIcon size={20} className="rotate-180" />
          </button>
        </div>

        <div aria-hidden className="text-mute grid grid-cols-7 text-center text-xs font-bold">
          {WEEKDAY_LABELS.map((label, index) => (
            <span key={index}>{label}</span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-0.5 sm:gap-1">
          {cells.map((date, index) => {
            if (date === null) return <div key={`blank-${index}`} />;

            const statuses = GAME_MODES.map((_, modeIndex) => statusOf(date, modeIndex));
            const hasAny = statuses.some((status) => status !== null);
            const isSelected = date === selected;

            return (
              <button
                key={date}
                type="button"
                disabled={!hasAny}
                aria-pressed={isSelected}
                aria-current={date === today ? "date" : undefined}
                aria-label={formatChallengeDateLabel(date)}
                onClick={() => setSelected(date)}
                className={cn(
                  "flex h-14 flex-col items-center justify-center gap-1 rounded-xl border-2 text-sm font-bold",
                  !hasAny && "text-mute border-transparent opacity-50",
                  hasAny && !isSelected && "bg-surface-2 border-transparent",
                  hasAny && !isSelected && date === today && "border-line",
                  isSelected && "border-c1 bg-surface shadow-hard",
                )}
              >
                <span>{Number(date.slice(8))}</span>
                <span aria-hidden className="flex items-center sm:gap-0.5">
                  {statuses.map((status, modeIndex) =>
                    status === null ? (
                      <span key={GAME_MODES[modeIndex].id} className="size-2.5 sm:size-3" />
                    ) : (
                      <StatusDot
                        key={GAME_MODES[modeIndex].id}
                        status={status}
                        accent={GAME_MODES[modeIndex].accent}
                      />
                    ),
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <div className="text-mute flex flex-col gap-1.5 text-xs font-bold">
          <ul className="flex flex-wrap gap-x-4 gap-y-1">
            {GAME_MODES.map((mode) => (
              <li key={mode.id} className="flex items-center gap-1.5">
                <span
                  className={cn(
                    "border-line size-3 rounded-full border-[1.5px]",
                    ACCENT_BG[mode.accent],
                  )}
                />
                {mode.name}
              </li>
            ))}
          </ul>
          <ul className="flex flex-wrap gap-x-4 gap-y-1">
            {LEGEND_STATUSES.map((status) => (
              <li key={status} className="flex items-center gap-1.5">
                <StatusDot status={status} accent="c1" />
                {STATUS_LABEL[status]}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CalendarDayPanel
        date={selected}
        today={today}
        rows={GAME_MODES.map((mode, modeIndex) => ({
          mode,
          status: statusOf(selected, modeIndex),
        }))}
      />
    </div>
  );
}
