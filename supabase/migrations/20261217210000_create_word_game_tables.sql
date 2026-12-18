-- Añade el significado de la palabra, que se muestra en la ventana final.

alter table public.words add column meaning text;

alter table public.words
  add constraint words_meaning_not_blank
  check (meaning is null or length(btrim(meaning)) > 0);

-- La función cambia de columnas devueltas, así que se recrea.
drop function public.get_daily_word(date);

create function public.get_daily_word(p_date date)
returns table (challenge_date date, word text, hint text, meaning text)
language sql
stable
security definer
set search_path = ''
as $$
  select d.challenge_date, w.word, w.hint, w.meaning
  from public.daily_words d
  join public.words w on w.id = d.word_id
  where d.challenge_date = p_date
    and d.challenge_date <= (now() at time zone 'America/Panama')::date
    and w.is_active
$$;

revoke all on function public.get_daily_word(date) from public;
grant execute on function public.get_daily_word(date) to anon, authenticated;