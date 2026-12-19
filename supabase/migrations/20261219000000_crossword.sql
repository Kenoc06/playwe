-- Fase 5A: crucigrama diario (banco de palabras, tableros y entradas)

create table public.crossword_words (
  id uuid primary key default gen_random_uuid(),
  word text not null check (word ~ '^[A-ZÑ]{3,12}$'),
  clue text not null check (char_length(btrim(clue)) between 1 and 300),
  biblical_reference text not null check (char_length(btrim(biblical_reference)) between 1 and 120),
  status text not null default 'draft'
    check (status in ('draft', 'reviewed', 'scheduled', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (word, clue)
);

create table public.crosswords (
  id uuid primary key default gen_random_uuid(),
  challenge_date date unique,
  grid_width smallint not null check (grid_width between 3 and 20),
  grid_height smallint not null check (grid_height between 3 and 20),
  grid_data jsonb not null,
  generation_status text not null default 'generated'
    check (generation_status in ('generated', 'edited')),
  status text not null default 'draft'
    check (status in ('draft', 'reviewed', 'scheduled', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status in ('draft', 'reviewed') or challenge_date is not null)
);

create table public.crossword_entries (
  id uuid primary key default gen_random_uuid(),
  crossword_id uuid not null references public.crosswords (id) on delete cascade,
  crossword_word_id uuid not null references public.crossword_words (id) on delete restrict,
  orientation text not null check (orientation in ('across', 'down')),
  start_row smallint not null check (start_row >= 0),
  start_column smallint not null check (start_column >= 0),
  answer_length smallint not null check (answer_length between 3 and 12),
  clue_number smallint not null check (clue_number >= 1),
  unique (crossword_id, orientation, clue_number),
  unique (crossword_id, orientation, start_row, start_column),
  unique (crossword_id, crossword_word_id)
);

create index crossword_entries_word_idx on public.crossword_entries (crossword_word_id);

create or replace function public.set_crossword_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger crossword_words_updated_at
  before update on public.crossword_words
  for each row execute function public.set_crossword_updated_at();

create trigger crosswords_updated_at
  before update on public.crosswords
  for each row execute function public.set_crossword_updated_at();

-- Sin acceso directo para visitantes
alter table public.crossword_words enable row level security;
alter table public.crosswords enable row level security;
alter table public.crossword_entries enable row level security;

revoke all on public.crossword_words from anon, authenticated;
revoke all on public.crosswords from anon, authenticated;
revoke all on public.crossword_entries from anon, authenticated;

-- Tablero de una fecha (solo hoy o pasadas, y publicado)
create or replace function public.get_daily_crossword(p_date date)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'id', c.id,
    'challengeDate', c.challenge_date,
    'width', c.grid_width,
    'height', c.grid_height,
    'rows', c.grid_data -> 'rows',
    'entries', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', e.id,
          'number', e.clue_number,
          'orientation', e.orientation,
          'row', e.start_row,
          'column', e.start_column,
          'length', e.answer_length,
          'clue', w.clue,
          'reference', w.biblical_reference
        )
        order by e.orientation, e.clue_number
      )
      from public.crossword_entries e
      join public.crossword_words w on w.id = e.crossword_word_id
      where e.crossword_id = c.id
    ), '[]'::jsonb)
  )
  from public.crosswords c
  where c.challenge_date = p_date
    and c.status = 'published'
    and p_date <= (now() at time zone 'America/Panama')::date;
$$;

-- Fechas con crucigrama publicado (para el historial y el calendario)
create or replace function public.get_crossword_dates(
  p_from date default null,
  p_to date default null
)
returns table (challenge_date date)
language sql
stable
security definer
set search_path = ''
as $$
  select c.challenge_date
  from public.crosswords c
  where c.status = 'published'
    and c.challenge_date is not null
    and c.challenge_date <= least(
      coalesce(p_to, date '9999-12-31'),
      (now() at time zone 'America/Panama')::date
    )
    and (p_from is null or c.challenge_date >= p_from)
  order by c.challenge_date desc;
$$;

revoke all on function public.get_daily_crossword(date) from public;
revoke all on function public.get_crossword_dates(date, date) from public;
grant execute on function public.get_daily_crossword(date) to anon, authenticated;
grant execute on function public.get_crossword_dates(date, date) to anon, authenticated;