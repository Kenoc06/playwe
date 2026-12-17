# Diseño

Dirección visual: **Arcade nocturno**. Moderna y juguetona, con fondos oscuros, bordes marcados y sombras duras.

## Paleta

Se define en `src/app/globals.css`, en dos bloques: `:root` (oscuro, por defecto) y `:root[data-theme="light"]`. Para cambiar un color, edita solo ese archivo.

| Token       | Uso                                     |
| ----------- | --------------------------------------- |
| `bg`        | Fondo de la página                      |
| `surface`   | Botones, chips, barra de navegación     |
| `ink`       | Texto principal                         |
| `mute`      | Texto secundario                        |
| `line`      | Bordes y sombras duras                  |
| `c1/c2/c3`  | Acentos: palabra, personaje, crucigrama |
| `on-accent` | Texto sobre un acento                   |

## Tipografía

Bricolage Grotesque (`font-display`) para títulos y DM Sans (`font-sans`) para el texto. Se cargan con `next/font/google` en `src/app/layout.tsx`.

## Tema

- El atributo `data-theme` de `<html>` decide el tema.
- Un script en `<head>` lo aplica antes de pintar (`themeInitScript`), por eso no hay parpadeo.
- La preferencia se guarda en `localStorage` con la clave `playwe:v1:theme`. Si el navegador bloquea el almacenamiento, el tema funciona solo durante la sesión.

## Navegación

- Móvil y tableta (menos de 1024 px): barra inferior con Inicio, Calendario y Estadísticas. Los juegos se alcanzan desde Inicio. En las pantallas de juego la barra se oculta y aparece una flecha para volver.
- Escritorio (1024 px o más): barra superior con los seis destinos.
- Los destinos se definen en `src/config/navigation.ts`; los juegos salen de `src/config/games.ts`.

## Decisiones

| Decisión                                               | Motivo                                                                             |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| La fecha y la cuenta atrás se calculan en el navegador | Si se calcularan al compilar, la página mostraría la fecha del día del despliegue. |
| Racha y progreso diario no se muestran todavía         | Dependen de la persistencia local, que llega en la Fase 6.                         |
| Barra inferior móvil con tres destinos                 | Seis no caben legibles en 390 px; los juegos están en Inicio.                      |
