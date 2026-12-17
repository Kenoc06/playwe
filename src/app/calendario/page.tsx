import type { Metadata } from "next";
import { ComingSoon } from "@/components/shared/ComingSoon";

export const metadata: Metadata = { title: "Calendario" };

export default function CalendarPage() {
  return (
    <ComingSoon
      title="Calendario"
      description="Aquí podrás volver a jugar los desafíos de días anteriores."
    />
  );
}
