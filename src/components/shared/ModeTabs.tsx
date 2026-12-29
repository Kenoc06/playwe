import Link from "next/link";
import { cn } from "@/utils/cn";

type Tab = { id: "daily" | "random"; href: string; label: string };

export function ModeTabs({ tabs, current }: { tabs: readonly Tab[]; current: Tab["id"] }) {
  return (
    <nav aria-label="Modalidad" className="flex flex-wrap gap-2">
      {tabs.map((tab) => (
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
