export type ReleaseNote = {
  version: string;
  date: string;
  title: string;
  changes: string[];
};

/** Novedades visibles para los jugadores. La versión más reciente va arriba. */
export const releaseNotes: ReleaseNote[] = [
  {
    version: "1.3.0",
    date: "28 de diciembre de 2026",
    title: "Compite en el crucigrama",
    changes: [
      "El crucigrama del día ya tiene clasificación por tiempo.",
      "Publica tu nombre al completarlo, si quieres.",
    ],
  },
  {
    version: "1.2.0",
    date: "28 de diciembre de 2026",
    title: "Palabra aleatoria y más movimiento",
    changes: [
      "Nuevo modo «Palabra aleatoria» para seguir jugando cuando quieras.",
      "Las casillas de la palabra ahora se voltean al comprobar.",
      "Las características de cada personaje aparecen como cartas.",
    ],
  },
  {
    version: "1.1.0",
    date: "28 de diciembre de 2026",
    title: "Más cómodo de jugar",
    changes: [
      "Nuevo botón «Comprobar palabra» debajo del teclado.",
      "La clasificación ahora está junto a tus intentos.",
      "Las notas de parche se abren desde el icono del megáfono.",
      "En Personaje aleatorio puedes pulsar «Jugar otra» cuando quieras.",
    ],
  },
  {
    version: "1.0.2",
    date: "28 de diciembre de 2026",
    title: "Tu tiempo es justo",
    changes: [
      "El cronómetro ahora solo cuenta mientras estás en el sitio.",
      "La cuenta regresiva del nuevo desafío ya no depende del reloj de tu dispositivo.",
    ],
  },
  {
    version: "1.0.1",
    date: "28 de diciembre de 2026",
    title: "Más fácil de ver",
    changes: [
      "Las letras descartadas del teclado ahora casi desaparecen.",
      "El crucigrama distingue mejor las casillas con letra de los bloques.",
      "El modo de personajes ahora se llama «Adivina el personaje».",
      "Los crucigramas anteriores se juegan desde el Calendario.",
    ],
  },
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
