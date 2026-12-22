select 'funcion' as tipo,
       p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')' as objeto,
       'definer=' || p.prosecdef
       || ' anon=' || has_function_privilege('anon', p.oid, 'execute')
       || ' auth=' || has_function_privilege('authenticated', p.oid, 'execute') as detalle
from pg_proc p
where p.pronamespace = 'public'::regnamespace

union all

select 'tabla', c.relname::text,
       'rls=' || c.relrowsecurity
       || ' anon=' || has_table_privilege('anon', c.oid, 'select, insert, update, delete')
       || ' auth=' || has_table_privilege('authenticated', c.oid, 'select, insert, update, delete')
from pg_class c
where c.relnamespace = 'public'::regnamespace
  and c.relkind in ('r', 'v', 'm')

union all

select 'politica', tablename || ': ' || policyname, cmd || ' ' || roles::text
from pg_policies
where schemaname = 'public'

union all

select 'cron', jobname::text, schedule || ' activo=' || active
from cron.job

order by 1, 2;