create table public.characters (
  id uuid primary key default gen_random_uuid(),
  primary_name text not null unique check (btrim(primary_name) <> ''),
  name_meaning text,
  description text not null check (btrim(description) <> ''),
  scripture_references text[] not null default '{}',
  status text not null default 'draft'
    check (status in ('draft', 'reviewed', 'scheduled', 'published')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.character_aliases (
  id uuid primary key default gen_random_uuid(),
  character_id uuid not null references public.characters (id) on delete cascade,
  alias text not null check (btrim(alias) <> ''),
  search_key text not null check (search_key <> ''),
  display_order smallint not null default 0,
  unique (character_id, search_key)
);
create index character_aliases_search_key_idx on public.character_aliases (search_key);

create table public.character_tags (
  id smallint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  description text,
  display_order smallint not null default 0
);

create table public.character_tag_options (
  id uuid primary key default gen_random_uuid(),
  tag_id smallint not null references public.character_tags (id) on delete cascade,
  value text not null check (btrim(value) <> ''),
  display_order smallint not null default 0,
  unique (tag_id, value)
);

-- "detail" guarda, por ejemplo, la persona de una relación: value = 'Hermano de', detail = 'Caín'.
create table public.character_tag_values (
  id uuid primary key default gen_random_uuid(),
  character_id uuid not null references public.characters (id) on delete cascade,
  tag_id smallint not null,
  value text not null,
  detail text,
  unique (character_id, tag_id, value),
  foreign key (tag_id, value)
    references public.character_tag_options (tag_id, value)
    on update cascade on delete restrict
);
create index character_tag_values_character_idx on public.character_tag_values (character_id);
create index character_tag_values_tag_value_idx on public.character_tag_values (tag_id, value);

create table public.daily_characters (
  id uuid primary key default gen_random_uuid(),
  character_id uuid not null references public.characters (id) on delete restrict,
  challenge_date date not null unique,
  created_at timestamptz not null default now()
);
create index daily_characters_character_idx on public.daily_characters (character_id);

create trigger characters_set_updated_at
  before update on public.characters
  for each row execute function public.set_updated_at();

-- Las siete etiquetas (Cualidad reemplaza a Función).
insert into public.character_tags (slug, name, display_order) values
  ('genero', 'Género', 1),
  ('libro', 'Libro de primera aparición', 2),
  ('ocupacion', 'Ocupación', 3),
  ('pueblo', 'Pueblo o nacionalidad', 4),
  ('epoca', 'Época', 5),
  ('relacion', 'Relaciones', 6),
  ('cualidad', 'Cualidad', 7);

-- Sin acceso directo para visitantes; la lectura pública irá por funciones seguras (4B).
alter table public.characters enable row level security;
alter table public.character_aliases enable row level security;
alter table public.character_tags enable row level security;
alter table public.character_tag_options enable row level security;
alter table public.character_tag_values enable row level security;
alter table public.daily_characters enable row level security;

revoke all on table public.characters from anon, authenticated;
revoke all on table public.character_aliases from anon, authenticated;
revoke all on table public.character_tags from anon, authenticated;
revoke all on table public.character_tag_options from anon, authenticated;
revoke all on table public.character_tag_values from anon, authenticated;
revoke all on table public.daily_characters from anon, authenticated;