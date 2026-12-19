import Link from "next/link";
import { cn } from "@/utils/cn";

const TABS = [
  { id: "daily", href: "/personajes", label: "Personaje diario" },
  { id: "random", href: "/personajes/aleatorio", label: "Personaje aleatorio" },
] as const;

export function CharacterModeTabs({ current }: { current: "daily" | "random" }) {
  return (
    <nav aria-label="Modalidad" className="flex flex-wrap gap-2">
      {TABS.map((tab) => (
        <Link
          key={tab.id}
          href={tab.href}
          aria-current={tab.id === current ? "page" : undefined}
          className={cn(
            "border-line rounded-full border-2 px-4 py-2 text-sm font-bold",
            tab.id === current ? "bg-c3 text-on-accent shadow-hard" : "bg-surface text-ink",
          )}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
