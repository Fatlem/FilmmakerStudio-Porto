begin;
-- Hitungan kunjungan per hari. Tidak menyimpan IP, cookie, atau data pribadi.
create table if not exists public.filmmaker_visits (
  day date not null,
  path text not null check (path ~ '^/[a-z0-9/-]{0,100}$'),
  device text not null check (device in ('mobile', 'desktop')),
  source text not null check (source in ('direct', 'search', 'social', 'other', 'internal')),
  views integer not null default 0,
  visitors integer not null default 0,
  primary key (day, path, device, source)
);
alter table public.filmmaker_visits enable row level security;
revoke all on public.filmmaker_visits from public, anon, authenticated;
grant select, insert, update on public.filmmaker_visits to service_role;

create or replace function public.filmmaker_track(p_day date, p_path text, p_device text, p_source text, p_fresh boolean)
returns void language sql security invoker set search_path = '' as $$
  insert into public.filmmaker_visits as v (day, path, device, source, views, visitors)
  values (p_day, p_path, p_device, p_source, 1, case when p_fresh then 1 else 0 end)
  on conflict (day, path, device, source)
  do update set views = v.views + 1, visitors = v.visitors + excluded.visitors;
$$;
revoke execute on function public.filmmaker_track(date, text, text, text, boolean) from public, anon, authenticated;
grant execute on function public.filmmaker_track(date, text, text, text, boolean) to service_role;
commit;
