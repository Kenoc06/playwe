import type { Metadata } from "next";
import { connection } from "next/server";
import { RandomCharacterGame } from "@/components/games/RandomCharacterGame";
import { StateMessage } from "@/components/shared/StateMessage";
import { getCharacterNames } from "@/services/character-service";

export const metadata: Metadata = { title: "Personaje aleatorio" };

export default async function RandomCharacterPage() {
  await connection();
  const names = await getCharacterNames();

  if (names === null) {
    return (
      <StateMessage
        title="No pudimos cargar los personajes"
        description="Revisa tu conexión e inténtalo de nuevo."
      />
    );
  }
  if (names.length === 0) {
    return (
      <StateMessage
        title="Aún no hay personajes"
        description="Vuelve más tarde: estamos preparando el contenido."
      />
    );
  }
  return <RandomCharacterGame names={names} />;
}
