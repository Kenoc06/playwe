import Link from "next/link";
import type { GameMode } from "@/config/games";
import { cn } from "@/utils/cn";
import { NavIcon } from "./icons";

const ACCENTS = {
  c1: { card: "bg-c1", icon: "text-c1" },
  c2: { card: "bg-c2", icon: "text-c2" },
  c3: { card: "bg-c3", icon: "text-c3" },
} as const;

export function GameCard({ mode, tilt }: { mode: GameMode; tilt: "left" | "right" }) {
  const accent = ACCENTS[mode.accent];

  return (
    <Link
      href={mode.href}
      className={cn(
        "border-line text-on-accent shadow-hard-lg flex flex-1 items-center gap-4 rounded-[22px] border-2 p-4 transition-transform hover:-translate-y-1 active:translate-x-1 active:translate-y-1 active:shadow-none motion-reduce:transition-none md:flex-col md:items-start md:p-5",
        accent.card,
        tilt === "left" ? "rotate-[-0.8deg]" : "rotate-[0.8deg]",
      )}
    >
      <span
        className={cn(
          "border-line bg-bg grid size-16 shrink-0 place-items-center rounded-[18px] border-2",
          accent.icon,
        )}
      >
        <NavIcon id={mode.id} size={32} />
      </span>
      <span className="flex min-w-0 flex-col gap-1">
        <span className="font-display text-[22px] leading-[1.05] font-extrabold">{mode.name}</span>
        <span className="text-sm leading-snug font-medium">{mode.description}</span>
      </span>
    </Link>
  );
}
