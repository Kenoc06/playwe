## Palabras (Fase 7B)

Ruta: `/admin-panel/palabras`. Solo entra el administrador (ver Acceso).

- Estados guardados: Borrador y Revisada. Programada y Publicada se deducen de la fecha asignada
  (futura = programada, hoy o antes = publicada).
- La dificultad se calcula sola por longitud: 1-6 Fácil, 7-9 Media, 10-12 Difícil.
- Solo se programa una palabra Revisada y activa, en hoy o una fecha futura, y nunca sobre una fecha ocupada.
- Una palabra publicada no se puede eliminar, desactivar, quitar de su fecha ni cambiar de texto
  (la pista, el significado y la categoría sí se corrigen).
- Una palabra con fecha asignada no vuelve a Borrador. Solo se quita una asignación futura.
- Cada cambio queda en `admin_audit_log` (disparadores `words_audit` y `daily_words_audit`).
- El servidor usa `service_role` con permisos limitados a estas tablas.

## Personajes (Fase 7C)

Ruta: `/admin-panel/personajes`.

- Estados guardados: Borrador, Revisado y Publicado. Un personaje **publicado** entra al juego
  (autocompletado, modo aleatorio) aunque no tenga fecha; para programarlo debe estar publicado y activo.
- Se guardan de una vez el personaje, sus nombres de búsqueda y sus etiquetas, con la función SQL
  `admin_save_character` (una sola transacción).
- Obligatorios: nombre, descripción, género, libro, época, al menos una ocupación, un pueblo y 1 o 2
  cualidades. La relación es opcional y no entra en la comparación.
- Los valores de cada etiqueta salen de listas cerradas; el servidor rechaza cualquier valor fuera de ellas.
- Un personaje con fecha asignada debe seguir publicado y activo. Solo se quita una asignación futura.
  Un personaje con fecha (pasada o futura) no se puede eliminar.
- Cada cambio queda en `admin_audit_log` (disparadores sobre `characters`, `character_aliases`,
  `character_tag_options`, `character_tag_values` y `daily_characters`).

  ### Listas cerradas

Ruta: `/admin-panel/personajes/listas`.

- Se pueden añadir, renombrar y eliminar los valores de Libro, Ocupación, Pueblo, Época, Relaciones y Cualidad.
  En Ocupación y Pueblo se puede indicar la forma femenina (se muestra en personajes femeninos).
- La lista de Género es fija: el juego depende de sus dos valores.
- Si se renombra un valor, los personajes que lo usan se actualizan solos (clave foránea con `on update cascade`).
- Un valor en uso por algún personaje no se puede eliminar.

## Crucigramas (Fase 7D)

Rutas: `/admin-panel/crucigramas` (lista y constructor) y `/admin-panel/crucigramas/palabras` (banco).

- **Banco de palabras**: cada entrada es palabra + adivinanza + referencia, en Borrador o Revisada. Solo las
  revisadas se usan en un crucigrama. Una palabra usada en algún crucigrama no cambia de texto ni se elimina
  (la adivinanza y la referencia sí se corrigen).
- **Constructor**: se eligen 6 o 7 palabras, el generador propone un tablero (con variantes), se pueden mover
  palabras a mano y se recalcula. El servidor vuelve a construir y validar el tablero al guardar
  (`admin_save_crossword`, una sola transacción) y nunca guarda uno inválido. Si no se puede generar, el panel
  indica las palabras problemáticas.
- **Estados**: el administrador solo elige Borrador o Revisado. Programado y Publicado se deducen de la fecha
  asignada (por dentro, tener fecha equivale a `status = 'published'`).
- Un crucigrama con fecha asignada no se edita ni se elimina. Solo se quita una asignación futura. Guardar un
  tablero lo devuelve a Borrador.
- El script `npm run crossword:generate` y los scripts SQL siguen funcionando como alternativa.
- Cada cambio queda en `admin_audit_log` (`crossword_words` y `crosswords`).