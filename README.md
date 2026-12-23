# Playwe

Plataforma web de minijuegos bíblicos diarios: https://playwe.vercel.app. El nombre se cambia desde `src/config/app.ts`.

**Estado:** versión 1.0.0 publicada (Fases 1 a 9 completas).

## Modos de juego

1. **Adivina la palabra**: palabra bíblica diaria, estilo Wordle.
2. **Character Dle**: adivinar un personaje bíblico comparando características.
3. **Crucigrama**: crucigrama bíblico diario.

Todos los desafíos cambian a las 00:00 de la zona horaria `America/Panama`.

## Tecnologías

| Tecnología            | Versión | Función                 |
| --------------------- | ------- | ----------------------- |
| Next.js (App Router)  | 16.5.2  | Framework principal     |
| React                 | 19.3.1  | Interfaces              |
| TypeScript            | 5.9.3   | Lenguaje                |
| Tailwind CSS          | 4.3.3   | Estilos                 |
| Supabase (PostgreSQL) | -       | Backend y base de datos |
| Zod                   | 4.6.7   | Validación de datos     |
| Vitest                | 5.1.2   | Pruebas unitarias       |
| Playwright            | 1.66.0  | Pruebas de interfaz     |
| Vercel                | -       | Hosting y despliegue    |

## Requisitos

- Node.js **22.12 o superior** (lo exige Vitest 5).
- npm 10 o superior.
- Git.

## Instalación

```bash
git clone https://github.com/Kenoc06/playwe.git
cd playwe
npm install
```

Crea `.env.local` a partir de `.env.example` y completa los valores de tu proyecto de Supabase de **desarrollo**:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

`SUPABASE_SERVICE_ROLE_KEY` es privada: salta todas las reglas de seguridad. No la pongas nunca en una variable `NEXT_PUBLIC_*`, ni en el código, ni en un commit.

Comprueba la conexión y arranca:

```bash
npm run db:check
npm run dev
```

La aplicación queda en <http://localhost:3000>.

## Scripts

| Comando                      | Qué hace                                              |
| ---------------------------- | ----------------------------------------------------- |
| `npm run dev`                | Servidor de desarrollo                                |
| `npm run build`              | Compilación de producción                             |
| `npm run check`              | Tipos + ESLint + formato + pruebas unitarias          |
| `npm run test`               | Pruebas unitarias (Vitest)                            |
| `npm run e2e`                | Pruebas de interfaz (Playwright)                      |
| `npm run format`             | Aplica el formato de Prettier                         |
| `npm run db:check`           | Verifica la conexión con Supabase usando `.env.local` |
| `npm run crossword:generate` | Genera el SQL de un crucigrama a partir de un JSON    |

La primera vez que uses `npm run e2e`, instala el navegador con `npx playwright install chromium`.

## Estructura

```text
playwe/
├── public/            Imágenes, iconos y logotipos
├── scripts/           Utilidades de línea de comandos
├── src/
│   ├── app/           Rutas (Next.js App Router)
│   ├── components/    Componentes visuales reutilizables
│   ├── modules/       Un módulo independiente por modo de juego
│   ├── services/      Lógica de negocio y acceso a datos
│   ├── hooks/         Hooks de React
│   ├── lib/           Utilidades de infraestructura (Supabase, fechas)
│   ├── schemas/       Esquemas de validación (Zod)
│   ├── types/         Tipos compartidos
│   ├── config/        Configuración central y variables de entorno
│   └── utils/         Funciones auxiliares
├── supabase/          Migraciones, datos semilla y funciones
├── tests/             Pruebas (unitarias y e2e)
└── docs/              Documentación técnica
```

## Flujo de trabajo con Git

- `main`: versión estable (producción).
- `develop`: integración y desarrollo.
- `feature/nombre`, `fix/nombre`, `hotfix/nombre`: ramas de trabajo que se fusionan mediante Pull Request.

Los commits siguen el formato `tipo: descripción` (`feat`, `fix`, `docs`, `chore`, `test`).

## Documentación

- [Arquitectura y decisiones técnicas](docs/architecture.md)
- [Decisiones de diseño](docs/decisions.md)
- [Almacenamiento local y migraciones](docs/local-storage.md)
- [Leaderboards](docs/leaderboard.md)
- [Scripts de contenido](docs/content-scripts.md)
- [Ambientes: desarrollo y producción](docs/environments.md)
- [Registro de cambios](CHANGELOG.md)
- [Diseño](docs/design.md)
- [Seguridad](docs/security.md)
- [Respaldos](docs/backups.md)
