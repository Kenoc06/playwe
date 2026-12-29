-- Clasificación del crucigrama: solo cuenta el tiempo (intentos siempre 1).
alter table public.leaderboard_entries
  drop constraint if exists leaderboard_entries_game_mode_check;

alter table public.leaderboard_entries
  add constraint leaderboard_entries_game_mode_check
  check (game_mode in ('word', 'character', 'crossword'));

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
  if p_game_mode not in ('word', 'character', 'crossword') then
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
  elsif p_game_mode = 'character' then
    if not exists (select 1 from public.daily_characters where challenge_date = p_challenge_date) then
      raise exception 'no challenge for that date';
    end if;
  else
    if p_attempts <> 1 then
      raise exception 'invalid attempts';
    end if;
    if not exists (
      select 1 from public.crosswords
      where challenge_date = p_challenge_date and status = 'published'
    ) then
      raise exception 'no challenge for that date';
    end if;
  end if;

  insert into public.leaderboard_entries
    (game_mode, challenge_date, display_name, attempts, completion_time_ms)
  values
    (p_game_mode, p_challenge_date, v_name, p_attempts, p_completion_ms);
end;
$$;