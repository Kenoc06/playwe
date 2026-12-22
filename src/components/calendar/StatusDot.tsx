import type { GameMode } from "@/config/games";
import type { DayStatus } from "@/modules/calendar/status";
import { cn } from "@/utils/cn";

export const ACCENT_BG = { c1: "bg-c1", c2: "bg-c2", c3: "bg-c3" } as const;

export const STATUS_LABEL: Record<DayStatus, string> = {
  new: "Pendiente",
  started: "En curso",
  done: "Completado",
  lost: "No lograda",
};

export const STATUS_BADGE_CLASS: Record<DayStatus, string> = {
  done: "bg-correct text-on-accent",
  started: "bg-present text-on-accent",
  lost: "bg-miss text-on-accent",
  new: "bg-surface-2 text-ink",
};

/** Vacío = pendiente, con centro = en curso, relleno = completado, rojo = no lograda. */
export function StatusDot({ status, accent }: { status: DayStatus; accent: GameMode["accent"] }) {
  return (
    <span
      className={cn(
        "border-line grid size-2.5 place-items-center rounded-full border-[1.5px] sm:size-3",
        status === "done" ? ACCENT_BG[accent] : status === "lost" ? "bg-miss" : "bg-surface",
      )}
    >
      {status === "started" ? (
        <span className={cn("size-1 rounded-full", ACCENT_BG[accent])} />
      ) : null}
    </span>
  );
}
