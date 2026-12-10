-- =====================================================================
-- Imran Molla website: database schema
-- Content, comments, likes, page views, newsletter, contact inbox.
-- Row Level Security: the public can read published content and submit
-- comments / messages / subscriptions; only admins can change anything.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- admins
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

-- The first person to sign in claims the site. After that, nobody else can.
create or replace function public.claim_admin()
returns boolean
language plpgsql security definer set search_path = public
as $$
begin
  if auth.uid() is null then return false; end if;
  if exists (select 1 from public.admins) then
    return exists (select 1 from public.admins where user_id = auth.uid());
  end if;
  insert into public.admins (user_id) values (auth.uid());
  return true;
end $$;

create or replace function public.admin_exists()
returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.admins) $$;

drop policy if exists "admins read own" on public.admins;
create policy "admins read own" on public.admins for select using (user_id = auth.uid());

-- ---------------------------------------------------------------- updated_at helper
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- ---------------------------------------------------------------- documents
-- Key/value JSON documents: 'site' (profile & settings), 'experience', 'skills',
-- 'achievements', 'testimonials', 'services', 'learning', 'privacy'.
create table if not exists public.documents (
  key text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.documents enable row level security;
drop trigger if exists documents_touch on public.documents;
create trigger documents_touch before update on public.documents for each row execute function public.touch_updated_at();
drop policy if exists "documents public read" on public.documents;
create policy "documents public read" on public.documents for select using (true);
drop policy if exists "documents admin write" on public.documents;
create policy "documents admin write" on public.documents for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------- posts
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text not null default '',
  body text not null default '',
  cover text not null default '',
  category text not null default 'General',
  tags text[] not null default '{}',
  featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at date not null default current_date,
  seo_title text not null default '',
  seo_description text not null default '',
  views integer not null default 0,
  likes integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.posts enable row level security;
drop trigger if exists posts_touch on public.posts;
create trigger posts_touch before update on public.posts for each row execute function public.touch_updated_at();
create index if not exists posts_published_idx on public.posts (status, published_at desc);
drop policy if exists "posts public read" on public.posts;
create policy "posts public read" on public.posts for select using ((status = 'published' and published_at <= current_date) or public.is_admin());
drop policy if exists "posts admin write" on public.posts;
create policy "posts admin write" on public.posts for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------- projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  type text not null default '',
  status text not null default '',
  featured boolean not null default false,
  sort_order integer not null default 99,
  published boolean not null default true,
  summary text not null default '',
  cover text not null default '',
  problem text not null default '',
  body text not null default '',
  results text not null default '',
  role text not null default '',
  stack text[] not null default '{}',
  metrics jsonb not null default '[]'::jsonb,
  gallery jsonb not null default '[]'::jsonb,
  live_url text not null default '',
  github_url text not null default '',
  video_url text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.projects enable row level security;
drop trigger if exists projects_touch on public.projects;
create trigger projects_touch before update on public.projects for each row execute function public.touch_updated_at();
drop policy if exists "projects public read" on public.projects;
create policy "projects public read" on public.projects for select using (published or public.is_admin());
drop policy if exists "projects admin write" on public.projects;
create policy "projects admin write" on public.projects for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------- gallery albums
create table if not exists public.albums (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  album_date date,
  photos jsonb not null default '[]'::jsonb,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.albums enable row level security;
drop trigger if exists albums_touch on public.albums;
create trigger albums_touch before update on public.albums for each row execute function public.touch_updated_at();
drop policy if exists "albums public read" on public.albums;
create policy "albums public read" on public.albums for select using (published or public.is_admin());
drop policy if exists "albums admin write" on public.albums;
create policy "albums admin write" on public.albums for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------- comments
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  email text not null default '' check (char_length(email) <= 200),
  body text not null check (char_length(body) between 2 and 3000),
  status text not null default 'pending' check (status in ('pending', 'approved', 'spam')),
  created_at timestamptz not null default now()
);
alter table public.comments enable row level security;
create index if not exists comments_post_idx on public.comments (post_id, status, created_at);
drop policy if exists "comments admin all" on public.comments;
create policy "comments admin all" on public.comments for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "comments public insert" on public.comments;
create policy "comments public insert" on public.comments for insert to anon, authenticated with check (status = 'pending');

-- Approved comments without the commenter's email.
create or replace view public.public_comments with (security_invoker = false) as
  select id, post_id, name, body, created_at from public.comments where status = 'approved';
grant select on public.public_comments to anon, authenticated;

-- ---------------------------------------------------------------- likes & views
create table if not exists public.page_views (
  id bigint generated always as identity primary key,
  path text not null,
  referrer text not null default '',
  created_at timestamptz not null default now()
);
alter table public.page_views enable row level security;
create index if not exists page_views_created_idx on public.page_views (created_at);
drop policy if exists "views admin read" on public.page_views;
create policy "views admin read" on public.page_views for select using (public.is_admin());

create or replace function public.track_view(p_path text, p_referrer text default '')
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if p_path is null or char_length(p_path) > 300 or p_path like '/admin%' then return; end if;
  insert into public.page_views (path, referrer) values (p_path, left(coalesce(p_referrer, ''), 300));
  if p_path like '/insights/%' then
    update public.posts set views = views + 1
      where slug = trim(both '/' from substring(p_path from 11)) and status = 'published';
  end if;
end $$;

create or replace function public.like_post(p_slug text)
returns integer
language sql security definer set search_path = public
as $$
  update public.posts set likes = likes + 1 where slug = p_slug and status = 'published' returning likes
$$;

-- Daily views for the dashboard chart.
create or replace function public.views_by_day(p_days integer default 30)
returns table (day date, views bigint)
language sql stable security definer set search_path = public
as $$
  select d::date, count(v.id)
  from generate_series(current_date - (p_days - 1), current_date, interval '1 day') d
  left join public.page_views v on v.created_at::date = d::date
  where public.is_admin()
  group by d order by d
$$;

create or replace function public.top_pages(p_days integer default 30, p_limit integer default 8)
returns table (path text, views bigint)
language sql stable security definer set search_path = public
as $$
  select path, count(*) from public.page_views
  where created_at > now() - make_interval(days => p_days) and public.is_admin()
  group by path order by count(*) desc limit p_limit
$$;

create or replace function public.top_referrers(p_days integer default 30, p_limit integer default 8)
returns table (referrer text, views bigint)
language sql stable security definer set search_path = public
as $$
  select referrer, count(*) from public.page_views
  where created_at > now() - make_interval(days => p_days) and referrer <> '' and public.is_admin()
  group by referrer order by count(*) desc limit p_limit
$$;

-- ---------------------------------------------------------------- newsletter
create table if not exists public.subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 200),
  created_at timestamptz not null default now()
);
alter table public.subscribers enable row level security;
drop policy if exists "subscribers admin all" on public.subscribers;
create policy "subscribers admin all" on public.subscribers for all using (public.is_admin()) with check (public.is_admin());

create or replace function public.subscribe(p_email text)
returns boolean
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.subscribers (email) values (lower(trim(p_email))) on conflict (email) do nothing;
  return true;
end $$;

-- ---------------------------------------------------------------- contact inbox
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 200),
  enquiry_type text not null default 'General' check (char_length(enquiry_type) <= 80),
  subject text not null default '' check (char_length(subject) <= 200),
  body text not null check (char_length(body) between 2 and 5000),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.messages enable row level security;
drop policy if exists "messages admin all" on public.messages;
create policy "messages admin all" on public.messages for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "messages public insert" on public.messages;
create policy "messages public insert" on public.messages for insert to anon, authenticated with check (is_read = false);

-- ---------------------------------------------------------------- grants
grant execute on function public.track_view(text, text) to anon, authenticated;
grant execute on function public.like_post(text) to anon, authenticated;
grant execute on function public.subscribe(text) to anon, authenticated;
grant execute on function public.admin_exists() to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.claim_admin() to authenticated;
grant execute on function public.views_by_day(integer) to authenticated;
grant execute on function public.top_pages(integer, integer) to authenticated;
grant execute on function public.top_referrers(integer, integer) to authenticated;

-- ---------------------------------------------------------------- storage
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

drop policy if exists "media public read" on storage.objects;
create policy "media public read" on storage.objects for select using (bucket_id = 'media');
drop policy if exists "media admin insert" on storage.objects;
create policy "media admin insert" on storage.objects for insert with check (bucket_id = 'media' and public.is_admin());
drop policy if exists "media admin update" on storage.objects;
create policy "media admin update" on storage.objects for update using (bucket_id = 'media' and public.is_admin());
drop policy if exists "media admin delete" on storage.objects;
create policy "media admin delete" on storage.objects for delete using (bucket_id = 'media' and public.is_admin());
