export type ReleaseNote = {
  version: string;
  date: string;
  title: string;
  changes: string[];
};

/** Novedades visibles para los jugadores. La versión más reciente va arriba. */
export const releaseNotes: ReleaseNote[] = [
  {
    version: "1.0.0",
    date: "22 de diciembre de 2026",
    title: "¡Playwe 1.0 ya está lista!",
    changes: [
      "Adivina la palabra: una palabra bíblica nueva cada día.",
      "Character Dle: descubre el personaje del día o juega uno aleatorio.",
      "Crucigrama bíblico diario.",
      "Calendario para jugar desafíos anteriores.",
      "Estadísticas y racha diaria.",
      "Clasificaciones en palabra y personajes.",
    ],
  },
];
