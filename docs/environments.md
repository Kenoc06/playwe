# Ambientes

Playwe usa dos ambientes completamente separados. Nunca se hacen cambios experimentales en producción.

## Resumen

| Ambiente   | Rama en Git             | Despliegue en Vercel | Base de datos          |
| ---------- | ----------------------- | -------------------- | ---------------------- |
| Producción | `main`                  | Production           | Supabase `playwe-prod` |
| Desarrollo | `develop` y `feature/*` | Preview              | Supabase `playwe-dev`  |
| Local      | cualquiera              | `npm run dev`        | Supabase `playwe-dev`  |

Ambos proyectos de Supabase usan la misma región (la opción "America", la única que ofrecía el panel al crearlos).

## Variables de entorno

| Variable                               | Pública | Production       | Preview y local  |
| -------------------------------------- | ------- | ---------------- | ---------------- |
| `NEXT_PUBLIC_SUPABASE_URL`             | Sí      | URL de `prod`    | URL de `dev`     |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Sí      | clave de `prod`  | clave de `dev`   |
| `SUPABASE_SERVICE_ROLE_KEY`            | **No**  | secret de `prod` | secret de `dev`  |
| ADMIN_EMAIL                            | **No**  | correo del admin | correo del admin |

- En local se definen en `.env.local`, que Git ignora. El archivo `.env.example` documenta los nombres.
- En Vercel se definen en **Settings → Environment Variables**, con valores distintos para Production y Preview.
- Los valores reales nunca se escriben en el código, en la documentación ni en GitHub.

## Flujo de publicación

1. Se trabaja en `feature/nombre` creada desde `develop`.
2. Pull Request hacia `develop`: Vercel genera una vista previa con la base de desarrollo.
3. Cuando una etapa está completa y probada, Pull Request de `develop` hacia `main`.
4. Se crea una etiqueta de versión (`v0.1.0`, `v0.2.0`, ...) y se actualiza `CHANGELOG.md`.
5. Vercel despliega `main` en producción.

## Verificación

- `npm run db:check` comprueba la conexión con el proyecto de Supabase indicado en `.env.local`.
- Rama de producción en Vercel: **Settings → Environments → Production → Branch Tracking** debe indicar `main`.
