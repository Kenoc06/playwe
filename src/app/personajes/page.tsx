import type { Metadata } from "next";
import { ComingSoon } from "@/components/shared/ComingSoon";

export const metadata: Metadata = { title: "Character Dle" };

export default function CharacterPage() {
  return (
    <ComingSoon title="Character Dle" description="Este juego estará disponible muy pronto." />
  );
}
