create extension if not exists pg_cron;

-- 05:05 UTC = 00:05 en Panamá (Panamá no usa horario de verano).
select cron.schedule(
  'purge-old-leaderboard-entries',
  '5 5 * * *',
  $$select public.purge_old_leaderboard_entries()$$
);