do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='papo_posts') then
    alter publication supabase_realtime add table public.papo_posts;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='papo_notifications') then
    alter publication supabase_realtime add table public.papo_notifications;
  end if;
end $$;
revoke update on public.papo_profiles from authenticated;
grant update (display_name, bio, avatar_url, updated_at) on public.papo_profiles to authenticated;
revoke update on public.papo_notifications from authenticated;
grant update (read_at) on public.papo_notifications to authenticated;
