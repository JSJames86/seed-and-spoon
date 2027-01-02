-- 1) Internal tables: no direct access for ordinary logins.
-- The website reads and writes these through its own API routes, which check
-- the person's role and use the service role, so they are unaffected.
drop policy if exists "Authenticated users can read tasks" on public.tasks;
drop policy if exists "Authenticated users can insert tasks" on public.tasks;
drop policy if exists "Authenticated users can update tasks" on public.tasks;
drop policy if exists "Authenticated users can delete tasks" on public.tasks;
drop policy if exists "Authenticated users can read activity logs" on public.activity_logs;
drop policy if exists "Authenticated read volunteer_hours_log" on public.volunteer_hours_log;
drop policy if exists "Authenticated read volunteer_role_assignments" on public.volunteer_role_assignments;
drop policy if exists "Authenticated read volunteer_audit_log" on public.volunteer_audit_log;
drop policy if exists "Authenticated read verification_letters" on public.verification_letters;

revoke all on public.tasks, public.activity_logs, public.volunteer_hours_log,
  public.volunteer_role_assignments, public.volunteer_audit_log,
  public.verification_letters from anon, authenticated;

-- 2) Invitations: accept every role the admin invite form offers
-- (data/accessRoles.js). Board member and client family were rejected before.
do $$
declare c text;
begin
  for c in select conname from pg_constraint
    where conrelid = 'public.invites'::regclass and contype = 'c'
      and pg_get_constraintdef(oid) like '%role%'
  loop
    execute format('alter table public.invites drop constraint %I', c);
  end loop;
end $$;
alter table public.invites add constraint invites_role_check
  check (role in ('client', 'donor', 'volunteer', 'board', 'staff', 'admin'));
