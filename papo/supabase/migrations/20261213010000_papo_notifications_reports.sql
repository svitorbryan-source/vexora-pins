create table if not exists public.papo_notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references auth.users(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  kind text not null check (kind in ('like','comment','follow')),
  post_id uuid references public.papo_posts(id) on delete cascade,
  comment_id uuid references public.papo_comments(id) on delete cascade,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  constraint papo_notifications_not_self check (actor_id is null or actor_id <> recipient_id)
);
create index if not exists papo_notifications_recipient_created_idx on public.papo_notifications(recipient_id, created_at desc);
alter table public.papo_notifications enable row level security;
drop policy if exists "papo notifications read own" on public.papo_notifications;
create policy "papo notifications read own" on public.papo_notifications for select to authenticated using (auth.uid() = recipient_id);
drop policy if exists "papo notifications mark own read" on public.papo_notifications;
create policy "papo notifications mark own read" on public.papo_notifications for update to authenticated using (auth.uid() = recipient_id) with check (auth.uid() = recipient_id);
grant select, update on public.papo_notifications to authenticated;

create table if not exists public.papo_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  post_id uuid references public.papo_posts(id) on delete cascade,
  reported_user_id uuid references auth.users(id) on delete cascade,
  reason text not null check (reason in ('spam','harassment','hate','sexual','violence','other')),
  details text not null default '',
  created_at timestamptz not null default now(),
  constraint papo_reports_target check (post_id is not null or reported_user_id is not null),
  constraint papo_reports_details_length check (char_length(details) <= 500)
);
create index if not exists papo_reports_created_idx on public.papo_reports(created_at desc);
alter table public.papo_reports enable row level security;
drop policy if exists "papo users submit own reports" on public.papo_reports;
create policy "papo users submit own reports" on public.papo_reports for insert to authenticated with check (auth.uid() = reporter_id);
drop policy if exists "papo users read own reports" on public.papo_reports;
create policy "papo users read own reports" on public.papo_reports for select to authenticated using (auth.uid() = reporter_id);
grant insert, select on public.papo_reports to authenticated;

create or replace function public.papo_notify_like()
returns trigger language plpgsql security definer set search_path = public
as $$
declare v_owner uuid;
begin
  select user_id into v_owner from public.papo_posts where id = new.post_id;
  if v_owner is not null and v_owner <> new.user_id then
    insert into public.papo_notifications(recipient_id, actor_id, kind, post_id) values (v_owner, new.user_id, 'like', new.post_id);
  end if;
  return new;
end;
$$;
create or replace function public.papo_notify_comment()
returns trigger language plpgsql security definer set search_path = public
as $$
declare v_owner uuid;
begin
  select user_id into v_owner from public.papo_posts where id = new.post_id;
  if v_owner is not null and v_owner <> new.user_id then
    insert into public.papo_notifications(recipient_id, actor_id, kind, post_id, comment_id) values (v_owner, new.user_id, 'comment', new.post_id, new.id);
  end if;
  return new;
end;
$$;
create or replace function public.papo_notify_follow()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.papo_notifications(recipient_id, actor_id, kind) values (new.followed_id, new.follower_id, 'follow');
  return new;
end;
$$;
drop trigger if exists papo_like_notification on public.papo_likes;
create trigger papo_like_notification after insert on public.papo_likes for each row execute function public.papo_notify_like();
drop trigger if exists papo_comment_notification on public.papo_comments;
create trigger papo_comment_notification after insert on public.papo_comments for each row execute function public.papo_notify_comment();
drop trigger if exists papo_follow_notification on public.papo_follows;
create trigger papo_follow_notification after insert on public.papo_follows for each row execute function public.papo_notify_follow();
revoke all on function public.papo_notify_like() from public, anon, authenticated;
revoke all on function public.papo_notify_comment() from public, anon, authenticated;
revoke all on function public.papo_notify_follow() from public, anon, authenticated;
