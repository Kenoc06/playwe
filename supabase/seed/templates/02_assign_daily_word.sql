-- ASIGNAR LA PALABRA DEL DÍA (hoy o fechas futuras)
-- Fechas en formato 'AAAA-MM-DD'. Si una fecha ya tiene palabra, se omite.
-- Si una palabra no existe (error de escritura), esa fila no se asigna: revisa el resultado de abajo.

insert into public.daily_words (word_id, challenge_date)
select w.id, v.day::date
from (values
  ('2026-12-19', 'AGUIJADA'),
  ('2026-12-20', 'AJENJO')
  -- , ('2026-12-21', 'OTRAPALABRA')
) as v(day, word)
join public.words w on w.word = v.word
on conflict (challenge_date) do nothing;

-- Comprobar el calendario de hoy en adelante
select d.challenge_date, w.word
from public.daily_words d
join public.words w on w.id = d.word_id
where d.challenge_date >= (now() at time zone 'America/Panama')::date
order by d.challenge_date;

-- Próximos 30 días que todavía no tienen palabra
select d::date as fecha
from generate_series(
  (now() at time zone 'America/Panama')::date,
  (now() at time zone 'America/Panama')::date + 30,
  interval '1 day'
) d
where not exists (select 1 from public.daily_words x where x.challenge_date = d::date)
order by 1;

-- Cambiar la palabra de una fecha FUTURA ya asignada
-- (no cambies la de hoy ni fechas pasadas: las partidas guardadas de los jugadores quedarían inconsistentes)
-- update public.daily_words
-- set word_id = (select id from public.words where word = 'AJENJO')
-- where challenge_date = '2026-12-25';

-- OPCIONAL: rellenar los próximos 14 días sin palabra con palabras al azar que aún no se hayan usado
-- with free_days as (
--   select d::date as day, row_number() over (order by d) as n
--   from generate_series(
--     (now() at time zone 'America/Panama')::date,
--     (now() at time zone 'America/Panama')::date + 13,
--     interval '1 day'
--   ) d
--   where not exists (select 1 from public.daily_words x where x.challenge_date = d::date)
-- ),
-- unused as (
--   select w.id, row_number() over (order by random()) as n
--   from public.words w
--   where w.is_active
--     and not exists (select 1 from public.daily_words x where x.word_id = w.id)
-- )
-- insert into public.daily_words (word_id, challenge_date)
-- select u.id, f.day from free_days f join unused u on u.n = f.n;