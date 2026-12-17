import type { Metadata } from "next";
import { ComingSoon } from "@/components/shared/ComingSoon";

export const metadata: Metadata = { title: "Adivina la palabra" };

export default function WordPage() {
  return (
    <ComingSoon title="Adivina la palabra" description="Este juego estará disponible muy pronto." />
  );
}
