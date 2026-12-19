import type { Metadata } from "next";
import { connection } from "next/server";
import { CrosswordGame } from "@/components/games/CrosswordGame";
import { StateMessage } from "@/components/shared/StateMessage";
import { getChallengeDate } from "@/lib/date/panama";
import { getDailyCrossword } from "@/services/crossword-service";

export const metadata: Metadata = { title: "Crucigrama" };

export default async function CrosswordPage() {
  await connection();
  const result = await getDailyCrossword(getChallengeDate());

  if (result.status === "empty") {
    return (
      <StateMessage
        title="Aún no hay desafío para hoy"
        description="Vuelve más tarde: estamos preparando el crucigrama del día."
      />
    );
  }
  if (result.status === "error") {
    return (
      <StateMessage
        title="No pudimos cargar el desafío"
        description="Revisa tu conexión e inténtalo de nuevo."
      />
    );
  }
  return <CrosswordGame puzzle={result.puzzle} />;
}
