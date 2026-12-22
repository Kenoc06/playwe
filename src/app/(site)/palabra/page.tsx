import type { Metadata } from "next";
import { connection } from "next/server";
import { WordGame } from "@/components/games/WordGame";
import { StateMessage } from "@/components/shared/StateMessage";
import { getChallengeDate } from "@/lib/date/panama";
import { getLeaderboard } from "@/services/leaderboard-service";
import { getDailyWord } from "@/services/word-service";

export const metadata: Metadata = { title: "Adivina la palabra" };

export default async function WordPage() {
  await connection();
  const date = getChallengeDate();
  const [result, leaderboard] = await Promise.all([
    getDailyWord(date),
    getLeaderboard("word", date),
  ]);

  if (result.status === "empty") {
    return (
      <StateMessage
        title="Aún no hay desafío para hoy"
        description="Vuelve más tarde: estamos preparando la palabra del día."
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
  return <WordGame challenge={result.challenge} leaderboard={leaderboard} />;
}
