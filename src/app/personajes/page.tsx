import type { Metadata } from "next";
import { connection } from "next/server";
import { CharacterGame } from "@/components/games/CharacterGame";
import { StateMessage } from "@/components/shared/StateMessage";
import { getChallengeDate } from "@/lib/date/panama";
import { getCharacterNames, hasDailyCharacter } from "@/services/character-service";

export const metadata: Metadata = { title: "Character Dle" };

export default async function CharacterPage() {
  await connection();
  const date = getChallengeDate();
  const [names, hasDaily] = await Promise.all([getCharacterNames(), hasDailyCharacter(date)]);

  if (names === null || hasDaily === null) {
    return (
      <StateMessage
        title="No pudimos cargar el desafío"
        description="Revisa tu conexión e inténtalo de nuevo."
      />
    );
  }
  if (!hasDaily) {
    return (
      <StateMessage
        title="Aún no hay desafío para hoy"
        description="Vuelve más tarde: estamos preparando el personaje del día."
      />
    );
  }
  return <CharacterGame date={date} names={names} />;
}
