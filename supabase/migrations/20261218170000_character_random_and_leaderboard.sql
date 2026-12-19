-- Publicar resultados: ahora también valida que exista personaje del día en esa fecha.
create or replace function public.submit_leaderboard_entry(
  p_game_mode text,
  p_challenge_date date,
  p_display_name text,
  p_attempts integer,
  p_completion_ms integer
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_today date := (now() at time zone 'America/Panama')::date;
  v_name text := btrim(p_display_name);
begin
  if p_game_mode not in ('word', 'character') then
    raise exception 'invalid game mode';
  end if;
  if p_challenge_date < v_today - 1 or p_challenge_date > v_today then
    raise exception 'challenge date not open';
  end if;
  if char_length(v_name) not between 3 and 20 then
    raise exception 'invalid name';
  end if;
  if p_attempts < 1 or p_completion_ms < 0 then
    raise exception 'invalid result';
  end if;
  if p_game_mode = 'word' then
    if p_attempts > 7 then
      raise exception 'invalid attempts';
    end if;
    if not exists (select 1 from public.daily_words where challenge_date = p_challenge_date) then
      raise exception 'no challenge for that date';
    end if;
  else
    if not exists (select 1 from public.daily_characters where challenge_date = p_challenge_date) then
      raise exception 'no challenge for that date';
    end if;
  end if;

  insert into public.leaderboard_entries
    (game_mode, challenge_date, display_name, attempts, completion_time_ms)
  values
    (p_game_mode, p_challenge_date, v_name, p_attempts, p_completion_ms);
end;
$$;

-- Personaje aleatorio: evita repetir el anterior siempre que haya más de uno disponible.
create or replace function public.get_random_character_id(p_exclude_id uuid default null)
returns uuid
language sql
volatile
security definer
set search_path = ''
as $$
  select c.id
  from public.characters c
  where c.status = 'published' and c.is_active
    and (
      p_exclude_id is null
      or c.id <> p_exclude_id
      or (select count(*) from public.characters x where x.status = 'published' and x.is_active) < 2
    )
  order by random()
  limit 1;
$$;

-- Compara un intento con un personaje objetivo (modo aleatorio). Solo devuelve colores.
create or replace function public.compare_character_guess(p_guess_id uuid, p_target_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.characters c
    where c.id = p_target_id and c.status = 'published' and c.is_active
  ) then
    return null;
  end if;
  return public.character_comparison(p_guess_id, p_target_id);
end;
$$;

revoke all on function public.get_random_character_id(uuid) from public;
revoke all on function public.compare_character_guess(uuid, uuid) from public;
grant execute on function public.get_random_character_id(uuid) to anon, authenticated;
grant execute on function public.compare_character_guess(uuid, uuid) to anon, authenticated;