# Registro de cambios

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/). El proyecto usa versionado semántico.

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
