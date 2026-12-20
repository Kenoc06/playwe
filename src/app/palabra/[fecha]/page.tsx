import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { WordGame } from "@/components/games/WordGame";
import { StateMessage } from "@/components/shared/StateMessage";
import { getChallengeDate, isValidChallengeDate } from "@/lib/date/panama";
import { getDailyWord } from "@/services/word-service";

export const metadata: Metadata = { title: "Adivina la palabra" };

export default async function PastWordPage({ params }: { params: Promise<{ fecha: string }> }) {
  await connection();
  const { fecha } = await params;
  if (!isValidChallengeDate(fecha)) notFound();
  if (fecha === getChallengeDate()) redirect("/palabra");

  const result = await getDailyWord(fecha);

  if (result.status === "empty") {
    return (
      <StateMessage
        title="No hay palabra en esa fecha"
        description="Esa fecha no tiene un desafío publicado."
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
  return <WordGame challenge={result.challenge} leaderboard={null} isPast />;
}
