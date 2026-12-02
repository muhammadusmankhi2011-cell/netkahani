-- The first client used the name "watchlist". Keep existing databases intact
-- while aligning the public table name with the product language: My List.
alter table public.watchlist rename to my_list;
alter table public.my_list rename constraint watchlist_user_title_unique to my_list_user_title_unique;

drop policy "watchlist_select_own" on public.my_list;
drop policy "watchlist_insert_own" on public.my_list;
drop policy "watchlist_delete_own" on public.my_list;

revoke all on table public.my_list from anon, authenticated;
grant select, insert, delete on table public.my_list to authenticated;

create policy "my_list_select_own"
  on public.my_list for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "my_list_insert_own"
  on public.my_list for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "my_list_delete_own"
  on public.my_list for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Listing a person's saved titles is always scoped by user_id and newest first.
create index my_list_user_added_at_idx on public.my_list (user_id, added_at desc);
