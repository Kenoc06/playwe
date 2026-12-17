"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { getGameModeByPath } from "@/config/games";
import { NAV_ITEMS, isNavActive } from "@/config/navigation";
import { NavIcon } from "@/components/shared/icons";
import { cn } from "@/utils/cn";

const BAR_HEIGHT = "h-[calc(76px+env(safe-area-inset-bottom))]";

export function BottomNav() {
  const pathname = usePathname();

  // En las pantallas de juego el teclado ocupa la parte inferior.
  if (getGameModeByPath(pathname)) return null;

  return (
    <>
      <div aria-hidden="true" className={cn("lg:hidden", BAR_HEIGHT)} />
      <nav
        aria-label="Principal (móvil)"
        className={cn(
          "border-line bg-surface fixed inset-x-0 bottom-0 z-20 border-t-2 px-3 pb-[env(safe-area-inset-bottom)] lg:hidden",
          BAR_HEIGHT,
        )}
      >
        <ul className="flex h-[76px] items-center gap-2">
          {NAV_ITEMS.filter((item) => item.inBottomBar).map((item) => {
            const active = isNavActive(pathname, item.href);
            return (
              <li key={item.id} className="flex-1">
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-[54px] flex-col items-center justify-center gap-0.5 rounded-2xl border-2 text-xs font-bold",
                    active ? "border-line bg-c1 text-on-accent" : "text-mute border-transparent",
                  )}
                >
                  <NavIcon id={item.id} />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
