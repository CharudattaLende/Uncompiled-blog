begin;
alter table public.posts add column tags text[] not null default '{}', add column reading_time integer check(reading_time>0);
create table public.thoughts (
 id uuid primary key default gen_random_uuid(), content text not null check(length(trim(content)) between 1 and 2000),
 tags text[] not null default '{}', image_path text, image_alt text, external_link text check(external_link ~ '^https?://'),
 status public.post_status not null default 'draft', created_at timestamptz not null default now(),
 published_at timestamptz, check(status <> 'published' or published_at is not null)
);
create table public.stories (
 id uuid primary key default gen_random_uuid(), content text not null default '' check(length(content)<=480),
 media_path text, media_alt text, status public.post_status not null default 'draft',
 created_at timestamptz not null default now(), published_at timestamptz, expires_at timestamptz,
 check(length(trim(content))>0 or media_path is not null),
 check(status <> 'published' or (published_at is not null and expires_at is not null))
);
create function public.journal_publish() returns trigger language plpgsql set search_path='' as $$
begin
 if new.status='published' then
  if tg_op='INSERT' or old.status <> 'published' then new.published_at:=now();
  else new.published_at:=old.published_at; end if;
 else new.published_at:=null; end if;
 if tg_table_name='stories' then new.expires_at:=new.published_at+interval '24 hours'; end if;
 return new;
end $$;
create trigger story_publish before insert or update on public.stories for each row execute function public.journal_publish();
create trigger thought_publish before insert or update on public.thoughts for each row execute function public.journal_publish();
create index active_stories on public.stories(expires_at) where status='published';
create index latest_thoughts on public.thoughts(published_at desc) where status='published';
alter table public.stories enable row level security;
alter table public.thoughts enable row level security;
grant select on public.stories,public.thoughts to anon,authenticated;
grant insert,update,delete on public.stories,public.thoughts to authenticated;
create policy live_stories on public.stories for select to anon,authenticated using(status='published' and published_at<=now() and expires_at>now());
create policy live_thoughts on public.thoughts for select to anon,authenticated using(status='published' and published_at<=now());
create policy manage_stories on public.stories for all to authenticated using(public.is_site_owner()) with check(public.is_site_owner());
create policy manage_thoughts on public.thoughts for all to authenticated using(public.is_site_owner()) with check(public.is_site_owner());
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('journal-updates','journal-updates',false,10485760,array['image/jpeg','image/png','image/webp','image/avif']);
create policy update_uploads on storage.objects for all to authenticated using(bucket_id='journal-updates' and public.is_site_owner()) with check(bucket_id='journal-updates' and public.is_site_owner());
create policy visible_updates on storage.objects for select to anon,authenticated using(bucket_id='journal-updates' and (
 exists(select 1 from public.stories s where s.media_path=objects.name and s.status='published' and s.published_at<=now() and s.expires_at>now())
 or exists(select 1 from public.thoughts t where t.image_path=objects.name and t.status='published' and t.published_at<=now())));
commit;
