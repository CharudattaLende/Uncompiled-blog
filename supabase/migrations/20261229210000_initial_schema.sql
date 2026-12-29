create extension if not exists pgcrypto;

create type public.post_status as enum ('draft', 'published', 'archived');

create table public.site_owners (
  singleton boolean primary key not null default true check (singleton),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_site_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.site_owners
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_site_owner() from public;
grant execute on function public.is_site_owner() to anon, authenticated;

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint categories_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories (id) on delete set null,
  title text not null,
  slug text not null unique,
  excerpt text not null default '',
  content jsonb not null default '{"type":"doc","content":[]}'::jsonb,
  status public.post_status not null default 'draft',
  featured boolean not null default false,
  cover_image_path text,
  cover_image_alt text not null default '',
  seo_title text not null default '',
  seo_description text not null default '',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint posts_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint published_posts_have_date check (status <> 'published' or published_at is not null)
);

create index posts_publication_idx on public.posts (published_at desc) where status = 'published';
create index posts_category_idx on public.posts (category_id);
create index posts_search_idx on public.posts using gin (
  to_tsvector('english', coalesce(title, '') || ' ' || coalesce(excerpt, ''))
);

create function public.search_published_posts(search_query text)
returns table (id uuid, title text, slug text, excerpt text, published_at timestamptz)
language sql
stable
security invoker
set search_path = ''
as $$
  select p.id, p.title, p.slug, p.excerpt, p.published_at
  from public.posts as p
  where p.status = 'published'
    and to_tsvector('english', coalesce(p.title, '') || ' ' || coalesce(p.excerpt, ''))
      @@ websearch_to_tsquery('english', search_query)
  order by ts_rank(
    to_tsvector('english', coalesce(p.title, '') || ' ' || coalesce(p.excerpt, '')),
    websearch_to_tsquery('english', search_query)
  ) desc, p.published_at desc
  limit 50;
$$;
grant execute on function public.search_published_posts(text) to anon, authenticated;

create table public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger categories_touch_updated_at before update on public.categories
for each row execute function public.touch_updated_at();
create trigger posts_touch_updated_at before update on public.posts
for each row execute function public.touch_updated_at();
create trigger site_settings_touch_updated_at before update on public.site_settings
for each row execute function public.touch_updated_at();

alter table public.site_owners enable row level security;
alter table public.categories enable row level security;
alter table public.posts enable row level security;
alter table public.site_settings enable row level security;

create policy "owner can read owner record" on public.site_owners
for select to authenticated using (user_id = (select auth.uid()));

create policy "published categories are public" on public.categories
for select to anon, authenticated using (true);
create policy "owner manages categories" on public.categories
for all to authenticated using (public.is_site_owner()) with check (public.is_site_owner());

create policy "published posts are public" on public.posts
for select to anon, authenticated using (status = 'published' or public.is_site_owner());
create policy "owner manages posts" on public.posts
for all to authenticated using (public.is_site_owner()) with check (public.is_site_owner());

create policy "public reads site settings" on public.site_settings
for select to anon, authenticated using (true);
create policy "owner manages site settings" on public.site_settings
for all to authenticated using (public.is_site_owner()) with check (public.is_site_owner());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('blog-media', 'blog-media', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do nothing;

create policy "public can read blog media" on storage.objects
for select to anon, authenticated using (bucket_id = 'blog-media');
create policy "owner uploads blog media" on storage.objects
for insert to authenticated with check (bucket_id = 'blog-media' and public.is_site_owner());
create policy "owner updates blog media" on storage.objects
for update to authenticated using (bucket_id = 'blog-media' and public.is_site_owner())
with check (bucket_id = 'blog-media' and public.is_site_owner());
create policy "owner deletes blog media" on storage.objects
for delete to authenticated using (bucket_id = 'blog-media' and public.is_site_owner());

insert into public.categories (name, slug, description, sort_order) values
  ('Thoughts & Perspectives', 'thoughts', 'Questions, observations and reflections.', 1),
  ('Engineering Diaries', 'engineering', 'Learning, building and experimenting.', 2),
  ('Research Notes', 'research', 'Exploring ideas and emerging technologies.', 3),
  ('Microblogs & Quotes', 'thoughts-short', 'Little thoughts worth remembering.', 4),
  ('Reading & Discoveries', 'reading', 'Books, ideas and interesting finds.', 5),
  ('Life Beyond Code', 'life', 'Travel, photography and experiences.', 6)
on conflict (slug) do nothing;
