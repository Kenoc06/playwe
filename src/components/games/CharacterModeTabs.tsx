import { ModeTabs } from "@/components/shared/ModeTabs";

const TABS = [
  { id: "daily", href: "/personajes", label: "Personaje diario" },
  { id: "random", href: "/personajes/aleatorio", label: "Personaje aleatorio" },
] as const;

export function CharacterModeTabs({ current }: { current: "daily" | "random" }) {
  return <ModeTabs tabs={TABS} current={current} />;
}
