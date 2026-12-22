-- Moderación de rankings: el servidor puede leer los resultados y eliminar uno a uno.
-- No se audita toda la tabla (los jugadores publican resultados constantemente y la
-- limpieza automática también borra): solo se registra la eliminación hecha desde el panel.

grant select on public.leaderboard_entries to service_role;

create or replace function public.admin_delete_leaderboard_entry(p_id text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  removed public.leaderboard_entries;
begin
  delete from public.leaderboard_entries
  where id::text = p_id
  returning * into removed;

  if not found then
    return null;
  end if;

  insert into public.admin_audit_log (actor, table_name, record_id, operation, old_data)
  values (public.audit_actor(), 'leaderboard_entries', removed.id::text, 'delete', to_jsonb(removed));

  return jsonb_build_object('game_mode', removed.game_mode, 'challenge_date', removed.challenge_date);
end;
$$;

revoke all on function public.admin_delete_leaderboard_entry(text) from public, anon, authenticated;
grant execute on function public.admin_delete_leaderboard_entry(text) to service_role;