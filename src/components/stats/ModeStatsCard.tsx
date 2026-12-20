import type { ReactNode } from "react";
import { ACCENT_BG } from "@/components/calendar/StatusDot";
import type { GameMode } from "@/config/games";
import { formatElapsed } from "@/lib/date/format";
import { MODES_WITH_ATTEMPTS, MODES_WITH_LOSSES, type ModeStats } from "@/modules/statistics";
import { cn } from "@/utils/cn";

const DASH = "—";
const decimal = new Intl.NumberFormat("es", { maximumFractionDigits: 1 });

const time = (ms: number | null) => (ms === null ? DASH : formatElapsed(ms));
const whole = (value: number | null) => (value === null ? DASH : String(value));
const fraction = (value: number | null) => (value === null ? DASH : decimal.format(value));

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-surface-2 flex flex-col gap-0.5 rounded-xl px-3 py-2">
      <dt className="text-mute text-xs font-bold">{label}</dt>
      <dd className="font-display text-xl font-extrabold tabular-nums">{value}</dd>
    </div>
  );
}

export function ModeStatsCard({
  mode,
  stats,
  winStreaks,
  children,
}: {
  mode: GameMode;
  stats: ModeStats;
  /** Victorias seguidas; solo tiene sentido en los modos donde se puede perder. */
  winStreaks?: { current: number; best: number };
  children?: ReactNode;
}) {
  const showLosses = MODES_WITH_LOSSES.includes(mode.id);
  const showAttempts = MODES_WITH_ATTEMPTS.includes(mode.id);

  return (
    <section
      aria-labelledby={`stats-${mode.id}`}
      className="border-line bg-surface shadow-hard flex flex-col gap-3 rounded-2xl border-2 p-4"
    >
      <h2
        id={`stats-${mode.id}`}
        className="font-display flex items-center gap-2 text-xl font-extrabold"
      >
        <span
          className={cn("border-line size-3 rounded-full border-[1.5px]", ACCENT_BG[mode.accent])}
        />
        {mode.name}
      </h2>

      <dl className="grid grid-cols-2 gap-2">
        <Tile label="Jugadas" value={String(stats.played)} />
        <Tile label="Victorias" value={String(stats.wins)} />
        {showLosses ? <Tile label="Derrotas" value={String(stats.losses)} /> : null}
        {showLosses ? (
          <Tile
            label="% de victorias"
            value={stats.winRate === null ? DASH : `${stats.winRate}%`}
          />
        ) : null}
        {showAttempts ? <Tile label="Menos intentos" value={whole(stats.bestAttempts)} /> : null}
        <Tile label="Mejor tiempo" value={time(stats.bestTimeMs)} />
        {showAttempts ? (
          <Tile label="Intentos promedio" value={fraction(stats.averageAttempts)} />
        ) : null}
        <Tile label="Tiempo promedio" value={time(stats.averageTimeMs)} />
        {winStreaks ? <Tile label="Victorias seguidas" value={String(winStreaks.current)} /> : null}
        {winStreaks ? (
          <Tile label="Máx. victorias seguidas" value={String(winStreaks.best)} />
        ) : null}
      </dl>

      {children}
    </section>
  );
}
