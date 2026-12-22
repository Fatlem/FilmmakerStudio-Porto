begin;
create table if not exists public.filmmaker_content (
  id text primary key check (id = 'portfolio'),
  revision text not null,
  document jsonb not null check (jsonb_typeof(document) = 'object' and document ? 'revision' and document->>'revision' = revision)
);
alter table public.filmmaker_content enable row level security;
revoke all on public.filmmaker_content from public, anon, authenticated;
grant select, insert, update on public.filmmaker_content to service_role;

-- Public portfolio media only. Uploads use a signed URL from the admin API.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('filmmaker-media','filmmaker-media',true, 52428800,
  array['image/jpeg','image/png','image/webp','video/mp4','video/webm'])
on conflict (id) do nothing;
commit;
