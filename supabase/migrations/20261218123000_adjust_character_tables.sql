alter table public.character_tags
  add column is_comparable boolean not null default true;
update public.character_tags set is_comparable = false where slug = 'relacion';

alter table public.character_tag_options
  add column feminine_value text;

alter table public.characters
  rename column name_meaning to name_info;