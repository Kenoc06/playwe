import { StateMessage } from "@/components/shared/StateMessage";
import { getDailyCrossword } from "@/services/crossword-service";
import { CrosswordGame } from "./CrosswordGame";
import Link from "next/link";
import { getLeaderboard } from "@/services/leaderboard-service";

export async function CrosswordScreen({ date, today }: { date: string; today: string }) {
  const isToday = date === today;
  const [result, leaderboard] = await Promise.all([
    getDailyCrossword(date),
    isToday ? getLeaderboard("crossword", date) : null,
  ]);

  if (result.status === "empty") {
    return (
      <StateMessage
        title={isToday ? "Aún no hay desafío para hoy" : "No hay crucigrama en esa fecha"}
        description={
          isToday
            ? "Vuelve más tarde: estamos preparando el crucigrama del día."
            : "Esa fecha no tiene un crucigrama publicado."
        }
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

  return (
    <>
      <CrosswordGame puzzle={result.puzzle} leaderboard={leaderboard} isPast={!isToday} />
      <p className="border-line bg-surface mx-auto mt-10 w-full max-w-2xl rounded-xl border-2 px-4 py-3 text-center text-sm font-medium">
        ¿Quieres jugar más crucigramas? Juega los días anteriores desde el{" "}
        <Link href="/calendario" className="font-bold underline underline-offset-4">
          Calendario
        </Link>
        .
      </p>
    </>
  );
}
