# Respaldos y restauración

## Qué se respalda

Palabras, personajes, etiquetas, crucigramas, desafíos asignados e historial administrativo.
Los rankings no: se borran a los 7 días. El esquema está en `supabase/migrations/`.

## Hacer un respaldo

1. `.env.backup.local` debe tener la URL y la clave secreta de `playwe-prod`.
2. Ejecutar `npm run backup`.
3. Copiar el archivo de `backups/` a un lugar privado fuera de la PC.

Hacerlo después de cargar o cambiar contenido, al menos una vez al mes, y antes de cada migración.
El archivo contiene respuestas futuras: nunca se comparte ni se sube a GitHub.

## Ensayar la restauración

`npm run backup:ensayo` genera un archivo que se ejecuta en `playwe-dev` y deshace todo al final
(`rollback`). Nunca ejecutarlo en producción.

## Restaurar desde cero

1. Crear un proyecto nuevo en Supabase.
2. Ejecutar en el SQL Editor todas las migraciones, en orden por nombre.
3. Ejecutar el archivo de respaldo completo (no el de ensayo).
4. Crear el usuario administrador en Auth y desactivar el registro público.
5. Actualizar en Vercel las variables de Supabase y volver a desplegar.
