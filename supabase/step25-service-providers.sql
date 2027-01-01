-- Service providers get a service type, shown in the public directory and the new services page
alter table public.companies add column if not exists service_type text;

drop function if exists public.public_directory();
create function public.public_directory()
 returns table(id uuid, name text, role text, city text, country text, sells text, wants text, markets text, expos text[], jv_open boolean, service_type text)
 language sql stable security definer set search_path to 'public'
as $function$
  select c.id, c.name, c.role, c.city, c.country,
    regexp_replace(regexp_replace(regexp_replace(coalesce(c.sells,''), '[[:alnum:]._%+-]+@[[:alnum:].-]+\.[[:alpha:]]{2,}', '[contact hidden]', 'g'), '(https?://|www\.)(?!saisevents\.com)[^[:space:]]+', '[link hidden]', 'gi'), '\+?[0-9][0-9 ()-]{7,}[0-9]', '[contact hidden]', 'g'),
    regexp_replace(regexp_replace(regexp_replace(coalesce(c.wants,''), '[[:alnum:]._%+-]+@[[:alnum:].-]+\.[[:alpha:]]{2,}', '[contact hidden]', 'g'), '(https?://|www\.)(?!saisevents\.com)[^[:space:]]+', '[link hidden]', 'gi'), '\+?[0-9][0-9 ()-]{7,}[0-9]', '[contact hidden]', 'g'),
    c.markets, c.expos, c.jv_open, c.service_type
  from companies c
  where c.status = 'approved' and c.public_listing
  order by (c.role = 'Organiser') desc, c.created_at desc
  limit 500;
$function$;
grant execute on function public.public_directory() to anon, authenticated;
