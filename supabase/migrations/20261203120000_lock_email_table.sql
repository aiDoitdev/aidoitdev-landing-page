-- Lock the public waitlist table.
-- The Next.js server uses the service role key, which bypasses row level security.
-- The anon and authenticated roles must not be able to read or write emails directly.

alter table if exists public.email enable row level security;

revoke all on table public.email from anon, authenticated;

do $$
declare
  pol record;
begin
  for pol in
    select policyname
    from pg_policies
    where schemaname = 'public'
      and tablename = 'email'
  loop
    execute format('drop policy if exists %I on public.email', pol.policyname);
  end loop;
end $$;
