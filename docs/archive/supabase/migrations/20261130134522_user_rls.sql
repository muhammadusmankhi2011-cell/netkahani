create policy "profiles_select_own"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "profiles_insert_own"
  on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id);

create policy "profiles_update_own"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "profiles_delete_own"
  on public.profiles for delete to authenticated
  using ((select auth.uid()) = id);

create policy "watchlist_select_own"
  on public.watchlist for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "watchlist_insert_own"
  on public.watchlist for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "watchlist_delete_own"
  on public.watchlist for delete to authenticated
  using ((select auth.uid()) = user_id);
