create table if not exists public.papo_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text not null,
  display_name text not null default '',
  bio text not null default '',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint papo_profiles_username_format check (username ~ '^[a-z0-9_]{3,20}$')
);
create unique index if not exists papo_profiles_username_lower_uidx on public.papo_profiles (lower(username));

create table if not exists public.papo_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  content text not null,
  topic text not null default 'Geral',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint papo_posts_content_length check (char_length(content) between 1 and 500)
);
create index if not exists papo_posts_created_at_idx on public.papo_posts (created_at desc);

create table if not exists public.papo_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.papo_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now(),
  constraint papo_comments_content_length check (char_length(content) between 1 and 1000)
);
create index if not exists papo_comments_post_created_idx on public.papo_comments (post_id, created_at asc);

create table if not exists public.papo_likes (
  post_id uuid not null references public.papo_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table if not exists public.papo_follows (
  follower_id uuid not null references auth.users(id) on delete cascade,
  followed_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, followed_id),
  constraint papo_follows_no_self check (follower_id <> followed_id)
);

create table if not exists public.papo_signup_rate_limits (
  ip_hash text primary key,
  window_started_at timestamptz not null default now(),
  attempts integer not null default 1
);

create or replace function public.papo_allow_signup(p_ip_hash text)
returns boolean language plpgsql security definer set search_path = public
as $$
declare v_attempts integer;
begin
  insert into public.papo_signup_rate_limits (ip_hash, window_started_at, attempts)
  values (p_ip_hash, now(), 1)
  on conflict (ip_hash) do update
    set window_started_at = case when public.papo_signup_rate_limits.window_started_at < now() - interval '1 hour' then now() else public.papo_signup_rate_limits.window_started_at end,
    attempts = case when public.papo_signup_rate_limits.window_started_at < now() - interval '1 hour' then 1 else public.papo_signup_rate_limits.attempts + 1 end
  returning attempts into v_attempts;
  return v_attempts <= 5;
end;
$$;

alter table public.papo_profiles enable row level security;
alter table public.papo_posts enable row level security;
alter table public.papo_comments enable row level security;
alter table public.papo_likes enable row level security;
alter table public.papo_follows enable row level security;
alter table public.papo_signup_rate_limits enable row level security;

revoke all on public.papo_signup_rate_limits from anon, authenticated;
revoke all on function public.papo_allow_signup(text) from public, anon, authenticated;
grant execute on function public.papo_allow_signup(text) to service_role;

drop policy if exists "papo profiles readable" on public.papo_profiles;
create policy "papo profiles readable" on public.papo_profiles for select to authenticated using (true);
drop policy if exists "papo profile owner updates" on public.papo_profiles;
create policy "papo profile owner updates" on public.papo_profiles for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "papo posts readable" on public.papo_posts;
create policy "papo posts readable" on public.papo_posts for select to authenticated using (true);
drop policy if exists "papo users create own posts" on public.papo_posts;
create policy "papo users create own posts" on public.papo_posts for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "papo owners update posts" on public.papo_posts;
create policy "papo owners update posts" on public.papo_posts for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "papo owners delete posts" on public.papo_posts;
create policy "papo owners delete posts" on public.papo_posts for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "papo comments readable" on public.papo_comments;
create policy "papo comments readable" on public.papo_comments for select to authenticated using (true);
drop policy if exists "papo users create own comments" on public.papo_comments;
create policy "papo users create own comments" on public.papo_comments for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "papo owners delete comments" on public.papo_comments;
create policy "papo owners delete comments" on public.papo_comments for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "papo likes readable" on public.papo_likes;
create policy "papo likes readable" on public.papo_likes for select to authenticated using (true);
drop policy if exists "papo users like as self" on public.papo_likes;
create policy "papo users like as self" on public.papo_likes for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "papo users unlike as self" on public.papo_likes;
create policy "papo users unlike as self" on public.papo_likes for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "papo follows readable" on public.papo_follows;
create policy "papo follows readable" on public.papo_follows for select to authenticated using (true);
drop policy if exists "papo users follow as self" on public.papo_follows;
create policy "papo users follow as self" on public.papo_follows for insert to authenticated with check (auth.uid() = follower_id);
drop policy if exists "papo users unfollow as self" on public.papo_follows;
create policy "papo users unfollow as self" on public.papo_follows for delete to authenticated using (auth.uid() = follower_id);
