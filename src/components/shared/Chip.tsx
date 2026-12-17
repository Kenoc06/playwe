import type { ReactNode } from "react";

export function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="border-line bg-surface inline-flex w-fit items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-[13px] font-bold">
      {children}
    </span>
  );
}
