# Leaderboards

- Tabla `leaderboard_entries` con RLS activo y sin permisos directos para visitantes.
- Publicar: función `submit_leaderboard_entry` (solo desafío de hoy o ayer, hora de Panamá).
- Consultar: función `get_leaderboard` (máx. 50, ordenado por intentos, tiempo y fecha de creación).
- Retención: 7 días (hoy + 6 previos). La función `purge_old_leaderboard_entries()` borra lo anterior
  y es idempotente. `pg_cron` la ejecuta cada día a las 05:05 UTC (00:05 en Panamá).
- Cambiar la política: editar `- 6` en las tres funciones y reprogramar con `cron.schedule`.
- Limitación aceptada: sin cuentas ni antifraude; un visitante podría enviar puntuaciones falsas.

## Crucigrama (desde la 1.3.0, cambia las especificaciones 7.1 y 10)

- Se ordena solo por tiempo total; no muestra palabras. `attempts` se guarda siempre como 1.
- Solo se publica el crucigrama de hoy (o de ayer, si se cruza la medianoche).
- Las respuestas se validan en el navegador, así que un jugador con conocimientos técnicos podría
  hacer trampa. Se acepta (especificación 10.5).
