import type { Metadata } from "next";
import { connection } from "next/server";
import { CalendarView } from "@/components/calendar/CalendarView";
import { StateMessage } from "@/components/shared/StateMessage";
import { getChallengeDate } from "@/lib/date/panama";
import { getCharacterDates } from "@/services/character-service";
import { getCrosswordDates } from "@/services/crossword-service";
import { getWordDates } from "@/services/word-service";

export const metadata: Metadata = { title: "Calendario" };

export default async function CalendarPage() {
  await connection();
  const today = getChallengeDate();
  const [word, character, crossword] = await Promise.all([
    getWordDates(),
    getCharacterDates(),
    getCrosswordDates(),
  ]);

  if (word === null || character === null || crossword === null) {
    return (
      <StateMessage
        title="No pudimos cargar el calendario"
        description="Revisa tu conexión e inténtalo de nuevo."
      />
    );
  }
  return <CalendarView today={today} dates={{ word, character, crossword }} />;
}
