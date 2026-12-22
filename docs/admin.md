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