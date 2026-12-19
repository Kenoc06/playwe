-- Fase 3: tablas de "Adivina la palabra"

create table public.words (
  id uuid primary key default gen_random_uuid(),
  word text not null,
  hint text not null,
  category text,
  difficulty text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint words_word_format check (word ~ '^[A-ZÑ]{3,12}$'),
  constraint words_word_unique unique (word),
  constraint words_hint_not_blank check (length(btrim(hint)) > 0)
);

create table public.daily_words (
  id uuid primary key default gen_random_uuid(),
  word_id uuid not null references public.words (id) on delete restrict,
  challenge_date date not null,
  created_at timestamptz not null default now(),
  constraint daily_words_date_unique unique (challenge_date)
);

create index daily_words_word_id_idx on public.daily_words (word_id);

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger words_set_updated_at
  before update on public.words
  for each row execute function public.set_updated_at();

-- Seguridad: RLS activado y sin políticas públicas = visitantes sin acceso directo.
-- El servidor (service_role) sí puede leer y escribir.
alter table public.words enable row level security;
alter table public.daily_words enable row level security;
revoke all on public.words, public.daily_words from anon, authenticated;

-- Lectura pública controlada: solo devuelve la palabra de una fecha ya alcanzada
-- (según la hora de Panamá) y activa. Las fechas futuras nunca se exponen.
create function public.get_daily_word(p_date date)
returns table (challenge_date date, word text, hint text)
language sql
stable
security definer
set search_path = ''
as $$
  select d.challenge_date, w.word, w.hint
  from public.daily_words d
  join public.words w on w.id = d.word_id
  where d.challenge_date = p_date
    and d.challenge_date <= (now() at time zone 'America/Panama')::date
    and w.is_active
$$;

revoke all on function public.get_daily_word(date) from public;
grant execute on function public.get_daily_word(date) to anon, authenticated;