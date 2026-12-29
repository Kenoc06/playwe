import { ModeTabs } from "@/components/shared/ModeTabs";

const TABS = [
  { id: "daily", href: "/palabra", label: "Palabra diaria" },
  { id: "random", href: "/palabra/aleatoria", label: "Palabra aleatoria" },
] as const;

export function WordModeTabs({ current }: { current: "daily" | "random" }) {
  return <ModeTabs tabs={TABS} current={current} />;
}
