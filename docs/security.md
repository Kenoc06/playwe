# Seguridad

- Todas las tablas tienen RLS y ningún visitante tiene acceso directo. Solo se usan funciones públicas controladas.
- Las funciones de administración solo las ejecuta el servidor.
- El panel exige sesión y que el correo sea `ADMIN_EMAIL`. El registro público está desactivado.
- El ranking valida nombre, intentos y tiempo también en la base de datos.
- Cabeceras de seguridad en `next.config.ts`.
- Revisión de permisos: ejecutar `supabase/checks/security_audit.sql` al añadir tablas o funciones.

## Límites aceptados

- Las puntuaciones se pueden falsear (especificación 10.5) y no hay límite de peticiones propio.
- No se restringe el origen de los scripts con `Content-Security-Policy`.
