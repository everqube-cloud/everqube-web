create table public.seller_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 48),
  currency text not null check (currency in ('INR','USD','CAD','GBP','EUR','ZAR')),
  margin integer not null check (margin between 0 and 99)
);
alter table public.seller_preferences enable row level security;
revoke all on public.seller_preferences from public, anon, authenticated;
grant select,insert,update,delete on public.seller_preferences to authenticated;
create policy seller_own_preferences on public.seller_preferences for all to authenticated
using ((select auth.uid()) = user_id and (select auth.jwt()->>'is_anonymous') = 'false')
with check ((select auth.uid()) = user_id and (select auth.jwt()->>'is_anonymous') = 'false');
