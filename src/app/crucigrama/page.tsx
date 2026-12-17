import type { Metadata } from "next";
import { ComingSoon } from "@/components/shared/ComingSoon";

export const metadata: Metadata = { title: "Crucigrama" };

export default function CrosswordPage() {
  return <ComingSoon title="Crucigrama" description="Este juego estará disponible muy pronto." />;
}
