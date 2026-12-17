"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS, isNavActive } from "@/config/navigation";
import { cn } from "@/utils/cn";

export function TopNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Principal" className="mx-auto hidden lg:block">
      <ul className="flex items-center gap-1">
        {NAV_ITEMS.map((item) => {
          const active = isNavActive(pathname, item.href);
          return (
            <li key={item.id}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "block rounded-xl border-2 px-3 py-2 text-sm font-bold",
                  active
                    ? "border-line bg-c1 text-on-accent shadow-hard"
                    : "text-mute hover:text-ink border-transparent",
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
