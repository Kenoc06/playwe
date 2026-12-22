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

## Desafíos, rankings e historial (7E)

### Desafíos (`/admin-panel/desafios`)

Calendario de hoy−3 a hoy+14/30/60 días con la palabra, el personaje y el crucigrama asignados a cada día. Los huecos futuros muestran "Falta asignar" y llevan al listado filtrado para elegir contenido. Avisa (⚠) cuando lo asignado no se podría jugar: palabra o personaje desactivado, personaje sin publicar o crucigrama sin publicar. Servicio: `src/services/admin-challenge-service.ts`. El Resumen (`/admin-panel`) muestra el estado de hoy y cuántos días de la próxima semana tienen huecos.

### Rankings (`/admin-panel/rankings`)

Lista los resultados publicados por modo (palabra o personaje) y por fecha, en el mismo orden del ranking público (intentos y luego tiempo). Solo hay 7 fechas: la limpieza automática (`purge_old_leaderboard_entries`, pg_cron) borra el resto. Eliminar un resultado usa la función `admin_delete_leaderboard_entry(text)`, que borra la fila y escribe una fila `delete` en `admin_audit_log` con el correo del administrador. No hay un disparador de auditoría en toda la tabla: los jugadores publican constantemente y la limpieza diaria también borra, y eso llenaría el historial. Reglas puras: `src/modules/admin/rankings.ts`.

### Historial (`/admin-panel/historial`)

Muestra `admin_audit_log` (más reciente primero, 30 por página) con filtros por elemento y por operación, y un detalle "antes → después" por campo. Es solo lectura: el servidor solo tiene `select` sobre esa tabla, y no puede editar ni borrar registros. Reglas de presentación: `src/modules/admin/audit.ts`. Para que un elemento nuevo aparezca con nombre legible hay que añadirlo a `AUDIT_TABLES`.

### Migraciones de la 7E

- `20261221220000_admin_rankings.sql`: lectura de `leaderboard_entries` y función `admin_delete_leaderboard_entry`.
- `20261221230000_admin_audit_read.sql`: lectura de `admin_audit_log` para el servidor.
