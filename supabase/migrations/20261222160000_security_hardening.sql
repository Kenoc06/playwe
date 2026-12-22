-- Fase 8A: endurecimiento de permisos y validaciones. Se puede ejecutar más de una vez.

-- 1) Funciones internas: los visitantes no necesitan ejecutarlas
revoke all on function public.audit_actor() from public, anon, authenticated;
revoke all on function public.log_admin_change() from public, anon, authenticated;
revoke all on function public.set_updated_at() from public, anon, authenticated;
revoke all on function public.set_crossword_updated_at() from public, anon, authenticated;

-- 2) Ranking: las mismas reglas de la aplicación, ahora también en la base de datos.
-- "not valid" aplica la regla a los resultados nuevos sin revisar los ya guardados.
alter table public.leaderboard_entries
  drop constraint if exists leaderboard_entries_name_chars,
  drop constraint if exists leaderboard_entries_attempts_max,
  drop constraint if exists leaderboard_entries_time_max;

alter table public.leaderboard_entries
  add constraint leaderboard_entries_name_chars
    check (display_name ~ '^[[:alnum:] _.-]+$') not valid,
  add constraint leaderboard_entries_attempts_max
    check (attempts <= 100) not valid,
  add constraint leaderboard_entries_time_max
    check (completion_time_ms <= 86400000) not valid;