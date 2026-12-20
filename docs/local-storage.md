# Almacenamiento local

Playwe no tiene cuentas de jugador: el progreso, las estadísticas y la racha viven en `localStorage`
del navegador. No se sincronizan entre dispositivos ni navegadores, y se pierden si el usuario borra
los datos del sitio. Supabase no guarda intentos individuales.

Los ayudantes están en `src/lib/storage/local-store.ts`: `readRaw`, `writeRaw`, `listKeys`,
`subscribeToStore` e `isStorageAvailable`. Si el navegador no permite guardar (modo privado o datos
bloqueados), la app sigue funcionando con la memoria de la sesión y muestra un aviso en los juegos, el
calendario y las estadísticas.

## Claves

| Clave                                   | Contenido                                                          |
| --------------------------------------- | ------------------------------------------------------------------ |
| `playwe:storage-version`                | Versión del formato de los datos (número entero)                   |
| `playwe:v1:theme`                       | `dark` o `light`                                                   |
| `playwe:v1:word:<fecha>`                | Partida de la palabra de esa fecha                                 |
| `playwe:v1:word-published:<fecha>`      | Nombre con el que se publicó el resultado de esa fecha             |
| `playwe:v1:character:<fecha>`           | Partida del personaje diario de esa fecha (incluye la ficha)       |
| `playwe:v1:character-published:<fecha>` | Nombre con el que se publicó el resultado de esa fecha             |
| `playwe:v1:character-random`            | Partida aleatoria en curso (no cuenta en estadísticas ni en racha) |
| `playwe:v1:crossword:<fecha>`           | Letras, palabras completadas y tiempos del crucigrama de la fecha  |

`<fecha>` es `AAAA-MM-DD` según la hora de Panamá. Cada fecha tiene su propia partida por modo.

Las estadísticas y la racha no tienen claves propias: se calculan leyendo las partidas por fecha
(`src/modules/statistics`). Así un resultado no puede contarse dos veces ni quedar desfasado.

## Versiones y migraciones

La clave `playwe:storage-version` indica la versión del formato. Antes del primer uso del
almacenamiento, `src/lib/storage/migrations.ts` compara esa versión con `CURRENT_STORAGE_VERSION` y
aplica en orden las migraciones que falten.

- Sin marcador (datos anteriores a esta función, o usuario nuevo) se asume la versión 1 y se guarda el
  marcador.
- Los cambios de una migración se acumulan en memoria y se escriben juntos al final. Si una migración
  falla, no se escribe nada y los datos quedan como estaban.
- El marcador se escribe al final. Si algo se interrumpe antes, la migración se repite en la siguiente
  visita; por eso cada migración debe ser idempotente.
- Si los datos son de una versión más nueva que la aplicación (por ejemplo, tras volver a una versión
  anterior), no se tocan.

### Añadir una migración

1. Añade al final de `STORAGE_MIGRATIONS` un objeto `{ from, description, migrate }` con `from` igual a
   la versión actual. `migrate` recibe un `store` con `keys`, `get`, `set` y `remove`.
2. Sube `CURRENT_STORAGE_VERSION` en una unidad.
3. Escribe su prueba en `tests/storage-migrations.test.ts`.
4. Actualiza la tabla de claves de este documento.

El tema se lee por separado (`src/lib/theme.ts` y el script de `<head>`, para evitar el parpadeo), sin
pasar por las migraciones. Una migración que cambie la clave del tema debe actualizar también ese
código.

## Límites

- Los datos locales pueden manipularse desde el navegador. Se acepta (especificación 10.5): no hay
  antifraude, y la racha y las estadísticas son personales.
- La hora de fin de cada desafío sale del reloj del dispositivo.
