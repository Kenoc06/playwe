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
