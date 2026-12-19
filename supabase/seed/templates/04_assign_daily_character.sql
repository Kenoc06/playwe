-- ASIGNAR EL PERSONAJE DEL DÍA (hoy o fechas futuras)
-- Usa el nombre principal tal cual está guardado, por ejemplo 'José (hijo de Jacob)'.

insert into public.daily_characters (character_id, challenge_date)
select c.id, v.day::date
from (values
  ('2026-12-19', 'David'),
  ('2026-12-20', 'Salomón')
  -- , ('2026-12-21', 'OtroPersonaje')
) as v(day, name)
join public.characters c on c.primary_name = v.name
on conflict (challenge_date) do nothing;

-- Comprobar el calendario de hoy en adelante
select d.challenge_date, c.primary_name
from public.daily_characters d
join public.characters c on c.id = d.character_id
where d.challenge_date >= (now() at time zone 'America/Panama')::date
order by d.challenge_date;

-- Próximos 30 días que todavía no tienen personaje
select d::date as fecha
from generate_series(
  (now() at time zone 'America/Panama')::date,
  (now() at time zone 'America/Panama')::date + 30,
  interval '1 day'
) d
where not exists (select 1 from public.daily_characters x where x.challenge_date = d::date)
order by 1;

-- Cambiar el personaje de una fecha FUTURA ya asignada (no cambies hoy ni fechas pasadas)
-- update public.daily_characters
-- set character_id = (select id from public.characters where primary_name = 'Salomón')
-- where challenge_date = '2026-12-25';

-- OPCIONAL: rellenar los próximos 14 días sin personaje con personajes al azar que aún no se hayan usado
-- with free_days as (
--   select d::date as day, row_number() over (order by d) as n
--   from generate_series(
--     (now() at time zone 'America/Panama')::date,
--     (now() at time zone 'America/Panama')::date + 13,
--     interval '1 day'
--   ) d
--   where not exists (select 1 from public.daily_characters x where x.challenge_date = d::date)
-- ),
-- unused as (
--   select c.id, row_number() over (order by random()) as n
--   from public.characters c
--   where c.status = 'published' and c.is_active
--     and not exists (select 1 from public.daily_characters x where x.character_id = c.id)
-- )
-- insert into public.daily_characters (character_id, challenge_date)
-- select u.id, f.day from free_days f join unused u on u.n = f.n;