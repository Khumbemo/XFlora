-- XFlora database: accounts, admin role and the online gallery.
-- Run it in the Supabase SQL editor (Dashboard → SQL Editor → New query).
-- It is safe to run again after an update: it only adds what is missing.

------------------------------------------------------------
-- Profiles (one per account). Role is 'florist' or 'admin'.
------------------------------------------------------------
create table if not exists public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  display_name  text check (char_length(display_name) <= 60),
  shop          text check (char_length(shop) <= 80),
  role          text not null default 'florist' check (role in ('florist', 'admin')),
  created_at    timestamptz not null default now()
);
alter table public.profiles enable row level security;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

drop policy if exists "read own profile or admin reads all" on public.profiles;
create policy "read own profile or admin reads all" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
drop policy if exists "update own profile" on public.profiles;
create policy "update own profile" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

-- Users may change only their name and shop, never their role.
revoke update on public.profiles from authenticated, anon;
grant update (display_name, shop) on public.profiles to authenticated;

-- Create a profile automatically for each new account.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)), 60));
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Admins can promote or demote other accounts.
create or replace function public.set_role(target uuid, new_role text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  if target = auth.uid() then raise exception 'cannot change your own role'; end if;
  update public.profiles set role = new_role where id = target;
end;
$$;
revoke execute on function public.set_role(uuid, text) from public, anon;
grant execute on function public.set_role(uuid, text) to authenticated;

------------------------------------------------------------
-- Gallery posts
------------------------------------------------------------
create table if not exists public.posts (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  flower      text not null check (char_length(flower) between 1 and 80),
  caption     text check (char_length(caption) <= 500),
  shop        text check (char_length(shop) <= 80),
  location    text check (char_length(location) <= 80),
  price       text check (char_length(price) <= 40),
  contact     text check (char_length(contact) <= 120),
  image_url   text not null,
  likes       integer not null default 0
);
-- Photos must come from this project's own "flowers" storage bucket.
alter table public.posts drop constraint if exists posts_image_from_bucket;
alter table public.posts add constraint posts_image_from_bucket
  check (image_url like 'https://%/storage/v1/object/public/flowers/%') not valid;

alter table public.posts enable row level security;

drop policy if exists "posts are public" on public.posts;
create policy "posts are public" on public.posts for select using (true);
drop policy if exists "signed-in florists can post" on public.posts;
create policy "signed-in florists can post" on public.posts
  for insert to authenticated with check (user_id = auth.uid() and likes = 0);
drop policy if exists "authors and admins can delete" on public.posts;
create policy "authors and admins can delete" on public.posts
  for delete to authenticated using (user_id = auth.uid() or public.is_admin());

-- Likes go through this function so clients cannot set arbitrary counts.
create or replace function public.like_post(post_id uuid)
returns integer language sql security definer set search_path = public as $$
  update public.posts set likes = likes + 1 where id = post_id returning likes;
$$;
revoke execute on function public.like_post(uuid) from public, anon;
grant execute on function public.like_post(uuid) to authenticated;

-- Live feed updates.
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'posts') then
    alter publication supabase_realtime add table public.posts;
  end if;
end $$;

------------------------------------------------------------
-- Reports: signed-in florists flag posts; only admins can read or clear them
------------------------------------------------------------
create table if not exists public.reports (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  post_id     uuid not null references public.posts (id) on delete cascade,
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  reason      text not null check (reason in ('spam', 'inappropriate', 'notFlower', 'misleading', 'other')),
  details     text check (char_length(details) <= 300),
  unique (post_id, user_id)
);
alter table public.reports enable row level security;

drop policy if exists "signed-in florists can report" on public.reports;
create policy "signed-in florists can report" on public.reports
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "admins read reports" on public.reports;
create policy "admins read reports" on public.reports
  for select to authenticated using (public.is_admin());
drop policy if exists "admins clear reports" on public.reports;
create policy "admins clear reports" on public.reports
  for delete to authenticated using (public.is_admin());

------------------------------------------------------------
-- Photo storage (public bucket, JPEG only, 2 MB max)
------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('flowers', 'flowers', true, 2097152, array['image/jpeg'])
on conflict (id) do nothing;

drop policy if exists "signed-in florists upload photos" on storage.objects;
create policy "signed-in florists upload photos" on storage.objects
  for insert to authenticated with check (bucket_id = 'flowers');
drop policy if exists "owners and admins delete photos" on storage.objects;
create policy "owners and admins delete photos" on storage.objects
  for delete to authenticated using (bucket_id = 'flowers' and (owner = auth.uid() or public.is_admin()));

------------------------------------------------------------
-- Make yourself admin: sign up in the app first, then run this
-- with your own email address.
------------------------------------------------------------
-- update public.profiles set role = 'admin'
--   where id = (select id from auth.users where email = 'you@example.com');

-- Table access for the app's API roles. Row Level Security above still decides which rows each user sees.
-- (Needed when the project was created without "Grant API access to new tables automatically".)
grant usage on schema public to anon, authenticated;
grant select on public.posts to anon, authenticated;
grant select, insert, delete on public.posts to authenticated;
grant select, insert on public.profiles to authenticated;
grant select, insert, delete on public.reports to authenticated;
