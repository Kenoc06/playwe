create table if not exists public.leaderboard_entries (
  id uuid primary key default gen_random_uuid(),
  game_mode text not null check (game_mode in ('word', 'character')),
  challenge_date date not null,
  display_name text not null check (char_length(display_name) between 3 and 20),
  attempts integer not null check (attempts >= 1),
  completion_time_ms integer not null check (completion_time_ms >= 0),
  created_at timestamptz not null default now()
);

create index if not exists leaderboard_entries_ranking_idx
  on public.leaderboard_entries (game_mode, challenge_date, attempts, completion_time_ms);

alter table public.leaderboard_entries enable row level security;
revoke all on table public.leaderboard_entries from anon, authenticated;

-- Publicar un resultado. Solo acepta el desafío de hoy o de ayer (por si se cruza la medianoche).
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
  end if;

  insert into public.leaderboard_entries
    (game_mode, challenge_date, display_name, attempts, completion_time_ms)
  values
    (p_game_mode, p_challenge_date, v_name, p_attempts, p_completion_ms);
end;
$$;

-- Clasificación de un día (máximo 50), solo dentro de la ventana de 7 días.
create or replace function public.get_leaderboard(p_game_mode text, p_challenge_date date)
returns table (display_name text, attempts integer, completion_time_ms integer)
language sql
stable
security definer
set search_path = ''
as $$
  select e.display_name, e.attempts, e.completion_time_ms
  from public.leaderboard_entries e
  where e.game_mode = p_game_mode
    and e.challenge_date = p_challenge_date
    and e.challenge_date >= (now() at time zone 'America/Panama')::date - 6
  order by e.attempts, e.completion_time_ms, e.created_at
  limit 50;
$$;

-- Borra definitivamente lo anterior a 7 días (hoy + 6 días previos). Se puede ejecutar varias veces sin problema.
create or replace function public.purge_old_leaderboard_entries()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_deleted integer;
begin
  delete from public.leaderboard_entries
  where challenge_date < (now() at time zone 'America/Panama')::date - 6;
  get diagnostics v_deleted = row_count;
  return v_deleted;
end;
$$;

revoke all on function public.submit_leaderboard_entry(text, date, text, integer, integer) from public;
revoke all on function public.get_leaderboard(text, date) from public;
revoke all on function public.purge_old_leaderboard_entries() from public, anon, authenticated;

grant execute on function public.submit_leaderboard_entry(text, date, text, integer, integer) to anon, authenticated;
grant execute on function public.get_leaderboard(text, date) to anon, authenticated;