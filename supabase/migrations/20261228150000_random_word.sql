-- Palabra aleatoria: nunca la de hoy ni los borradores; evita repetir la anterior si hay otra.
create or replace function public.get_random_word(p_exclude text default null)
returns table (word text, hint text, meaning text)
language sql
volatile
security definer
set search_path = ''
as $$
  select w.word, w.hint, w.meaning
  from public.words w
  where w.is_active
    and w.status <> 'draft'
    and not exists (
      select 1 from public.daily_words d
      where d.word_id = w.id
        and d.challenge_date = (now() at time zone 'America/Panama')::date
    )
  order by (w.word = coalesce(p_exclude, '')), random()
  limit 1
$$;

revoke all on function public.get_random_word(text) from public;
grant execute on function public.get_random_word(text) to anon, authenticated;