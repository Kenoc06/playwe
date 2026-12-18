# Leaderboards

- Tabla `leaderboard_entries` con RLS activo y sin permisos directos para visitantes.
- Publicar: función `submit_leaderboard_entry` (solo desafío de hoy o ayer, hora de Panamá).
- Consultar: función `get_leaderboard` (máx. 50, ordenado por intentos, tiempo y fecha de creación).
- Retención: 7 días (hoy + 6 previos). La función `purge_old_leaderboard_entries()` borra lo anterior
  y es idempotente. `pg_cron` la ejecuta cada día a las 05:05 UTC (00:05 en Panamá).
- Cambiar la política: editar `- 6` en las tres funciones y reprogramar con `cron.schedule`.
- Limitación aceptada: sin cuentas ni antifraude; un visitante podría enviar puntuaciones falsas.
