# Decisiones de diseño

## Character Dle (cambios a la especificación)

- Se elimina la etiqueta "Función". La etiqueta "Cualidad" la reemplaza (1 o 2 valores por personaje).
- Comparación (antes: verde/rojo), ahora:
  - Verde: los valores son exactamente iguales.
  - Amarillo: coinciden en al menos un valor.
  - Rojo: no coincide ninguno.
- Todas las etiquetas comparables viven en `character_tag_values`, con listas cerradas en
  `character_tag_options`. Una clave foránea compuesta impide valores fuera de la lista.

- "Relaciones" no es comparable (`character_tags.is_comparable = false`): se guarda y se muestra en la ficha.
- Cada valor puede tener forma femenina (`character_tag_options.feminine_value`). La interfaz muestra la
  forma según el género del personaje; la comparación usa siempre el valor oficial (Profeta = Profetisa).
- `characters.name_info` guarda nombres alternativos o el significado del nombre; no se compara.
- Las listas cerradas se pueden editar más adelante desde el panel administrativo.

- La comparación de Character Dle se hace en la base de datos (`compare_daily_character_guess`):
  el navegador solo recibe los colores y nunca el personaje del día. Los visitantes no pueden
  ejecutar la función interna `character_comparison`.

- Character Dle (diario): el progreso, el cronómetro y la ficha se guardan en el navegador por fecha
  (`playwe:v1:character:<fecha>`). El tiempo se calcula con la hora del primer intento, por lo que
  sigue corriendo aunque se cierre la página. La ficha se entrega con el acierto.

- Character Dle aleatorio: el servidor elige el personaje (`get_random_character_id`), evitando repetir el
  anterior si hay más de uno. La partida se guarda en `playwe:v1:character-random`. No tiene
  leaderboard ni afecta la racha.

- Leaderboard de Character Dle: mismas tablas, funciones y limpieza de 7 días que Adivina la palabra
  (`game_mode = 'character'`). Solo se puede publicar el desafío de hoy o de ayer.

- El tiempo empieza con el primer intento y, desde la 1.0.2, en los tres modos solo cuenta
  mientras el sitio está a la vista (cambia la especificación 6.8).

## Fase 6: sistema general

- Palabra y personajes se juegan en fechas anteriores en `/palabra/[fecha]` y `/personajes/[fecha]`
  (la fecha de hoy redirige a la ruta principal). No muestran clasificación ni permiten publicar, para
  no duplicar resultados del leaderboard (especificación 8).
- El calendario lee las fechas publicadas con `get_word_dates`, `get_character_dates` y
  `get_crossword_dates` (solo hasta hoy en Panamá) y el estado de cada día del guardado local.
- Las estadísticas y la racha se calculan siempre a partir de las partidas guardadas por fecha: no hay
  contadores aparte.
- Racha: un día cuenta solo si los tres desafíos se ganaron el mismo día de su fecha, en hora de
  Panamá. Una victoria posterior a la medianoche es "histórica" y no suma. La racha se sigue mostrando
  si ayer se completó y hoy aún no. Las reglas están en `src/modules/statistics/streak.ts`
  (`STREAK_MODES`).
- Las estadísticas incluyen las fechas anteriores jugadas; solo la racha las excluye. El personaje
  aleatorio no cuenta.
- La palabra es el único modo donde se puede perder; las "victorias seguidas" solo existen ahí.
- El almacenamiento local tiene versión propia y migraciones (ver [almacenamiento local](local-storage.md)).
- Limitación aceptada: la hora de fin sale del reloj del dispositivo; quien lo cambie puede alterar su
  racha (sin antifraude, como en la sección 10.5 de la especificación).

## Fase 7E: desafíos, rankings e historial

- **Calendario de desafíos solo de lectura.** Asignar y quitar se hace desde cada palabra, personaje o crucigrama; el calendario únicamente muestra huecos y avisos, para no duplicar las reglas de programación.
- **Eliminación de rankings con registro propio.** Se audita cada eliminación hecha desde el panel mediante una función, no con un disparador sobre toda la tabla, para que las publicaciones de los jugadores y la limpieza automática no llenen el historial.
- **Historial inmutable desde la aplicación.** El servidor solo lee `admin_audit_log`; las correcciones, si hicieran falta, se hacen desde el SQL Editor.
- **Sin moderación de crucigramas ni de modos aleatorios:** no tienen ranking (especificación 10).

## Palabra aleatoria (1.2.0)

- El servidor elige la palabra (`get_random_word`): excluye la de hoy, las inactivas y los borradores.
  Las programadas para fechas futuras pueden salir (decisión del propietario).
- La partida se guarda en `playwe:v1:word-random`. No cuenta para la racha, las estadísticas ni la
  clasificación.
