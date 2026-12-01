-- Public profile fields, including privacy_settings and social_links, are publicly readable.
create policy "Public profiles are viewable by everyone" on public.profiles for select to anon, authenticated using (true);
grant select on public.profiles to anon;
create table public.friendships (requester_id uuid not null references public.profiles(id) on delete cascade, addressee_id uuid not null references public.profiles(id) on delete cascade, status text not null default 'pending' check (status in ('pending','accepted')), created_at timestamptz not null default now(), primary key(requester_id,addressee_id), check(requester_id<>addressee_id));
create unique index friendships_unique_pair on public.friendships (least(requester_id,addressee_id),greatest(requester_id,addressee_id));
alter table public.friendships enable row level security;
grant select,insert,delete on public.friendships to authenticated;
create policy "participants read friendships" on public.friendships for select to authenticated using (auth.uid() in (requester_id,addressee_id));
create policy "requester sends friendship" on public.friendships for insert to authenticated with check (auth.uid()=requester_id and status='pending');
create policy "participants remove friendship" on public.friendships for delete to authenticated using (auth.uid() in (requester_id,addressee_id));
create function public.songloud_accept_friend(p_requester uuid) returns void language plpgsql security definer set search_path='' as $$ begin update public.friendships set status='accepted' where requester_id=p_requester and addressee_id=auth.uid() and status='pending'; if not found then raise exception 'Заявка не найдена'; end if; end $$;
revoke all on function public.songloud_accept_friend(uuid) from public, anon;
grant execute on function public.songloud_accept_friend(uuid) to authenticated;
