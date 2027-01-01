-- Internal documents: direct access for admins only.
-- Checks profiles.role (what the website uses). public.is_admin() reads
-- role_assignments, which does not include the current admin accounts.
-- The website's own document pages use the service role and are unaffected.

alter policy "Authenticated users can read documents" on public.documents
  to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role::text in ('admin','executive_director')));

alter policy "Authenticated users can read internal docs" on storage.objects
  to authenticated
  using (bucket_id = 'internal-docs' and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role::text in ('admin','executive_director')));

alter policy "Admins can upload internal docs" on storage.objects
  to authenticated
  with check (bucket_id = 'internal-docs' and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role::text in ('admin','executive_director')));

alter policy "Admins can delete internal docs" on storage.objects
  to authenticated
  using (bucket_id = 'internal-docs' and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role::text in ('admin','executive_director')));
