# Registro de cambios

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/). El proyecto usa versionado semántico.

## [1.3.0] - 2026-12-28

### Añadido

- Clasificación del crucigrama diario por tiempo (migración `20261228200000_crossword_leaderboard.sql`).
- El crucigrama en la moderación de rankings del panel administrativo.

## [1.2.0] - 2026-12-28

### Añadido

- Modo «Palabra aleatoria» en `/palabra/aleatoria` (migración `20261228150000_random_word.sql`).
- Animaciones de volteo en las casillas de la palabra y en las características del personaje.

## [1.1.0] - 2026-12-28

### Añadido

- Botón «Comprobar palabra» en Adivina la palabra.
- Ventana de notas de parche en el encabezado, con aviso de novedades y enlace a los Releases de GitHub.

### Cambiado

- El botón de clasificación de la palabra está junto a los intentos.
- «Jugar otra» está siempre visible en Personaje aleatorio y sirve para reiniciar.

### Eliminado

- Tecla ENTER del teclado en pantalla y página `/novedades`.

## [1.0.2] - 2026-12-28

### Cambiado

- El cronómetro se pausa fuera del sitio en los tres modos (cambia la especificación 6.8).

### Corregido

- La cuenta regresiva y la fecha del inicio y de las estadísticas usan la hora del servidor.

## [1.0.1] - 2026-12-28

### Cambiado

- Las teclas de letras descartadas se muestran casi apagadas.
- Más contraste entre casillas y bloques del crucigrama, en ambos temas.
- «Character Dle» pasa a llamarse «Adivina el personaje».

### Eliminado

- Lista de crucigramas anteriores en `/crucigrama`; ahora hay un enlace al Calendario.

## [1.0.0] - 2026-12-22

Primera publicación.

### Añadido

- Logo e iconos de Playwe.
- Página de notas de parche (`/novedades`).

### Eliminado

- Imágenes de ejemplo de Next.js.

## [0.8.0] - 2026-12-22

### Añadido

- Script de respaldo y restauración del contenido (`npm run backup`).
- Cabeceras de seguridad y revisión de permisos de la base de datos.
- Pruebas e2e de acceso al panel y de pantallas pequeñas.

### Cambiado

- El ranking valida nombre, intentos y tiempo en la base de datos (migración `20261222160000_security_hardening.sql`).

### Corregido

- El calendario ya no se desborda en pantallas de 320px.

## [0.7.0] - 2026-12-22

### Añadido

- Panel administrativo en `/admin-panel` (sin enlace público), con acceso solo para el correo del administrador.
- Gestión de palabras, personajes (con listas cerradas de etiquetas) y crucigramas (banco de palabras, generador y editor manual del tablero).
- Programación de desafíos diarios sin duplicados y estados de contenido.
- Calendario de desafíos con avisos de huecos y de contenido que no se podría jugar, y Resumen del día.
- Moderación de rankings (eliminar resultados publicados).
- Historial de cambios con filtros y detalle antes/después.

### Cambiado

- Las páginas públicas pasan al grupo de rutas `(site)`.
- Las palabras tienen estado (borrador o revisada).

## 0.6.0

- Calendario general (`/calendario`): mes navegable con el estado de los tres modos en cada día y acceso a cualquier fecha con desafío publicado.
- Palabra y personajes se pueden jugar en fechas anteriores (`/palabra/[fecha]`, `/personajes/[fecha]`), sin clasificación ni publicación de puntuación.
- Estadísticas (`/estadisticas`): jugadas, victorias, derrotas, porcentaje de victorias, mejores resultados, promedios, distribución de intentos de la palabra, victorias seguidas e historial reciente.
- Racha diaria: exige ganar los tres desafíos el mismo día (hora de Panamá); las fechas anteriores no cuentan. También se muestra en el inicio, junto al avance de hoy.
- Almacenamiento local versionado (`playwe:storage-version`) con migraciones atómicas: si una falla, los datos quedan intactos.
- Aviso de almacenamiento no disponible también en el calendario.
- Migración SQL `20261219220000_challenge_dates.sql`: funciones `get_word_dates` y `get_character_dates`.

## 0.5.0

- Crucigrama: generador automático de tableros (6 o 7 palabras, conectado, con el mayor número de cruces posible) y script `npm run crossword:generate` que produce el SQL.
- Tablero con teclado en pantalla y físico, flechas, cambio de dirección, saltos entre pistas y cronómetro que sigue corriendo.
- Comprobación automática: las palabras correctas se bloquean, con animación breve; las incorrectas siguen editables.
- Ventana final con tiempo y respuestas, y guardado local por fecha.
- Historial de crucigramas anteriores en `/crucigrama/[fecha]`.

## 0.4.0

- Character Dle: búsqueda con autocompletado (incluye nombres alternativos), comparación en tres colores
  hecha en el servidor, intentos ilimitados, cronómetro que sigue corriendo, guardado local y ficha bíblica.
- Personaje aleatorio, sin leaderboard y sin repetición consecutiva.
- Leaderboard diario de Character Dle con borrado automático a los 7 días.
- Etiquetas con listas cerradas y formas femeninas (Profeta/Profetisa); "Cualidad" reemplaza a "Función".
- Plantillas SQL para agregar contenido y asignar desafíos diarios.

## 0.3.0

- Adivina la palabra: tablero, teclado en pantalla y físico, pista al quinto intento, cronómetro.
- Guardado local por fecha, con aviso si el navegador no permite guardar.
- Ventana final con palabra, significado, intentos y tiempo.
- Leaderboard diario con publicación voluntaria y borrado automático a los 7 días.

## [0.2.0] - 2026-12-17

Fase 2: diseño general (dirección visual "Arcade nocturno").

### Añadido

- Paleta con tema oscuro (por defecto) y claro, definida en `src/app/globals.css`.
- Tipografías Bricolage Grotesque (títulos) y DM Sans (texto).
- Selector de tema con preferencia guardada en el navegador y sin parpadeo al cargar.
- Cabecera, navegación superior (escritorio) e inferior (móvil) y página de inicio con los tres modos.
- Fecha y cuenta atrás hasta el próximo desafío, según la hora de Panamá.
- Páginas provisionales para los juegos, el calendario y las estadísticas.
- Componentes compartidos: tarjeta de juego, chip, botones, iconos.

### Cambiado

- `colors` se eliminó de `src/config/app.ts`: la paleta vive solo en `globals.css`.
- El registro de juegos incluye descripción y color de acento.

## [0.1.0] - 2026-12-17

Fase 1: preparación del proyecto.

### Añadido

- Proyecto Next.js 16 con TypeScript, Tailwind CSS 4 y ESLint.
- Estructura modular de carpetas (`modules`, `services`, `components`, `schemas`, etc.).
- Configuración central de la aplicación (`src/config/app.ts`) y registro de modos de juego (`src/config/games.ts`).
- Validación de variables de entorno con Zod, separando las públicas de las de servidor.
- Clientes de Supabase para navegador, servidor y administración. El cliente administrativo está protegido con `server-only`.
- Utilidades de fecha para `America/Panama`: fecha del desafío, validación, suma de días y tiempo hasta el cambio de día.
- Pruebas unitarias con Vitest (16 pruebas) y configuración de Playwright con una prueba de humo.
- Prettier con ordenación de clases de Tailwind.
- Scripts `check`, `format`, `e2e` y `db:check`.
- Proyectos de Supabase separados para desarrollo y producción, y despliegue en Vercel.
- Documentación inicial: README, arquitectura y ambientes.

### Cambiado

- `@types/node` fijado en la versión 22 por compatibilidad con Vitest 5.
- `typecheck` genera primero los tipos de rutas de Next.js, para que funcione en un clon limpio.
