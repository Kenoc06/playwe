import type { Metadata } from "next";
import { ComingSoon } from "@/components/shared/ComingSoon";

export const metadata: Metadata = { title: "Estadísticas" };

export default function StatsPage() {
  return (
    <ComingSoon title="Estadísticas" description="Aquí verás tus estadísticas y tu racha diaria." />
  );
}
