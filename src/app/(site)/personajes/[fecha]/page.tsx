import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { CharacterGame } from "@/components/games/CharacterGame";
import { CharacterModeTabs } from "@/components/games/CharacterModeTabs";
import { StateMessage } from "@/components/shared/StateMessage";
import { getChallengeDate, isValidChallengeDate } from "@/lib/date/panama";
import { getCharacterNames, hasDailyCharacter } from "@/services/character-service";

export const metadata: Metadata = { title: "Adivina el personaje" };

export default async function PastCharacterPage({
  params,
}: {
  params: Promise<{ fecha: string }>;
}) {
  await connection();
  const { fecha } = await params;
  if (!isValidChallengeDate(fecha)) notFound();
  if (fecha === getChallengeDate()) redirect("/personajes");

  const [names, hasDaily] = await Promise.all([getCharacterNames(), hasDailyCharacter(fecha)]);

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
          title="No hay personaje en esa fecha"
          description="Esa fecha no tiene un desafío publicado."
        />
      </div>
    );
  }
  return <CharacterGame date={fecha} names={names} leaderboard={null} isPast />;
}
