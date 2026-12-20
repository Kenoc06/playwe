-- Fechas con palabra o personaje publicados (para el calendario).
-- Solo hasta hoy en Panamá: las fechas futuras nunca se exponen.

create or replace function public.get_word_dates(
  p_from date default null,
  p_to date default null
)
returns table (challenge_date date)
language sql
stable
security definer
set search_path = ''
as $$
  select d.challenge_date
  from public.daily_words d
  join public.words w on w.id = d.word_id
  where w.is_active
    and d.challenge_date <= least(
      coalesce(p_to, date '9999-12-31'),
      (now() at time zone 'America/Panama')::date
    )
    and (p_from is null or d.challenge_date >= p_from)
  order by d.challenge_date desc;
$$;

create or replace function public.get_character_dates(
  p_from date default null,
  p_to date default null
)
returns table (challenge_date date)
language sql
stable
security definer
set search_path = ''
as $$
  select d.challenge_date
  from public.daily_characters d
  join public.characters c on c.id = d.character_id
  where c.status = 'published'
    and c.is_active
    and d.challenge_date <= least(
      coalesce(p_to, date '9999-12-31'),
      (now() at time zone 'America/Panama')::date
    )
    and (p_from is null or d.challenge_date >= p_from)
  order by d.challenge_date desc;
$$;

revoke all on function public.get_word_dates(date, date) from public;
revoke all on function public.get_character_dates(date, date) from public;
grant execute on function public.get_word_dates(date, date) to anon, authenticated;
grant execute on function public.get_character_dates(date, date) to anon, authenticated;