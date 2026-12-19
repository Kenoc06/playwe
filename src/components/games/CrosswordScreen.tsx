import { StateMessage } from "@/components/shared/StateMessage";
import { getCrosswordDates, getDailyCrossword } from "@/services/crossword-service";
import { CrosswordGame } from "./CrosswordGame";
import { CrosswordHistory } from "./CrosswordHistory";

export async function CrosswordScreen({ date, today }: { date: string; today: string }) {
  const [result, dates] = await Promise.all([getDailyCrossword(date), getCrosswordDates()]);
  const isToday = date === today;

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
      <CrosswordGame puzzle={result.puzzle} isPast={!isToday} />
      <CrosswordHistory dates={dates ?? []} today={today} currentDate={date} />
    </>
  );
}
