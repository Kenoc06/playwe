import type { Metadata } from "next";
import { connection } from "next/server";
import { CharacterGame } from "@/components/games/CharacterGame";
import { CharacterModeTabs } from "@/components/games/CharacterModeTabs";
import { StateMessage } from "@/components/shared/StateMessage";
import { getChallengeDate } from "@/lib/date/panama";
import { getCharacterNames, hasDailyCharacter } from "@/services/character-service";
import { getLeaderboard } from "@/services/leaderboard-service";

export const metadata: Metadata = { title: "Adivina el personaje" };

export default async function CharacterPage() {
  await connection();
  const date = getChallengeDate();
  const [names, hasDaily, leaderboard] = await Promise.all([
    getCharacterNames(),
    hasDailyCharacter(date),
    getLeaderboard("character", date),
  ]);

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
      <div className="flex flex-col gap-2 pt-3">
        <CharacterModeTabs current="daily" />
        <StateMessage
          title="Aún no hay desafío para hoy"
          description="Vuelve más tarde: estamos preparando el personaje del día. Mientras tanto, prueba el modo aleatorio."
        />
      </div>
    );
  }
  return <CharacterGame date={date} names={names} leaderboard={leaderboard} />;
}
