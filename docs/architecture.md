# Arquitectura

## Principios

- **Modularidad:** cada modo de juego vive en su propio módulo y no depende de los demás.
- **Separación de capas:** presentación, lógica de negocio, acceso a datos, validación y configuración están separadas. Los componentes visuales no contienen las reglas de los juegos.
- **Seguridad por defecto:** las operaciones privilegiadas solo existen en código de servidor.
- **Sin cuentas de jugador:** el progreso, las estadísticas y las rachas se guardan localmente en el navegador. Supabase no guarda intentos individuales.

## Capas

| Capa                  | Carpeta                     | Responsabilidad                                         |
| --------------------- | --------------------------- | ------------------------------------------------------- |
| Presentación          | `src/app`, `src/components` | Rutas y componentes de interfaz                         |
| Lógica de juego       | `src/modules/<modo>`        | Reglas y servicios de cada modo, sin depender de React  |
| Servicios compartidos | `src/services`              | Acceso a datos y casos de uso comunes                   |
| Infraestructura       | `src/lib`                   | Clientes de Supabase y utilidades de fecha              |
| Validación            | `src/schemas`               | Esquemas Zod para datos externos                        |
| Configuración         | `src/config`                | Nombre de la app, modos de juego y variables de entorno |

## Módulos previstos

`word-game`, `character-game`, `crossword-game`, `calendar` y `statistics` (reglas del calendario, estadísticas y racha, sin depender de React). Los leaderboards viven en `src/services/leaderboard-service.ts`. El panel administrativo se añadirá en la Fase 7.

## Configuración central

`src/config/app.ts` concentra nombre, descripción, logotipo, icono, idioma, zona horaria y color principal. Cambiar el nombre comercial no exige tocar otros archivos.

`src/config/games.ts` es el registro de modos de juego. La navegación, el calendario y las estadísticas deben leerlo en lugar de repetir la lista.

### Cómo añadir un modo de juego nuevo

1. Crear el módulo en `src/modules/<nombre>/`.
2. Crear su ruta en `src/app/<ruta>/`.
3. Registrarlo en `src/config/games.ts`.
4. Añadir sus pruebas en `tests/`.

## Fechas y zona horaria

El desafío del día se calcula siempre con la hora de `America/Panama` (`src/lib/date/panama.ts`), nunca con la fecha del navegador. Las fechas se manejan como cadenas `YYYY-MM-DD`. Las pruebas cubren el cambio de día a medianoche de Panamá, el cambio de año y los años bisiestos.

## Almacenamiento local

El progreso se guarda en `localStorage`, con versión y migraciones. Ver [almacenamiento local](local-storage.md).

## Supabase y seguridad

Hay tres clientes en `src/lib/supabase/`:

| Archivo     | Dónde se usa                  | Clave                 | Salta RLS |
| ----------- | ----------------------------- | --------------------- | --------- |
| `client.ts` | Navegador                     | Publishable (pública) | No        |
| `server.ts` | Server Components y handlers  | Publishable (pública) | No        |
| `admin.ts`  | Solo código de servidor admin | Secret (privada)      | Sí        |

`server.ts` y `admin.ts` importan `server-only`. Si alguien los importa desde un componente de navegador, el build falla. Esto se comprobó en la Fase 1.

Las variables se validan con Zod al usarse (`env.public.ts` y `env.server.ts`). La clave privada nunca debe usar el prefijo `NEXT_PUBLIC_`.

La seguridad de los datos públicos dependerá de Row Level Security, que se define junto con las tablas en las fases siguientes.

## Pruebas

- **Unitarias (Vitest):** `tests/*.test.ts`. Reglas de cada juego, fechas y configuración.
- **Interfaz (Playwright):** `tests/e2e/`. Se ejecutan en un perfil móvil y uno de escritorio.
- `npm run check` ejecuta tipos, ESLint, formato y pruebas unitarias.

## Registro de decisiones

| Decisión                                            | Motivo                                                                                                        |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| TypeScript 5.9 y no 7.0                             | `eslint-config-next` solo admite TypeScript menor que 6.1.                                                    |
| `@types/node` 22                                    | Vitest 5 es incompatible con la versión 20 que instala el generador de Next.js.                               |
| Node 22.12 o superior                               | Requisito de Vitest 5.                                                                                        |
| `typecheck` ejecuta `next typegen` antes de `tsc`   | El tipo global `LayoutProps` solo se genera con `dev` o `build`; sin esto falla en un clon limpio.            |
| Variable `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`     | Nombre actual de la clave pública de Supabase. La clave `anon` antigua también funciona con el mismo cliente. |
| La ruta del panel admin no se creó en la Fase 1     | Debe ser una ruta personalizada, no evidente. Se define en la Fase 7.                                         |
| Dos proyectos de Supabase (desarrollo y producción) | Evita experimentar sobre datos reales. Ver [ambientes](environments.md).                                      |
