-- The public volunteer form collected a resume, LinkedIn, contact preference,
-- transportation, message, accommodations and two consents, but only name,
-- email, phone, roles and availability were ever saved.
-- Additive only. NULL on older rows means "never recorded", not "no".

alter table public.volunteer_applications
  add column if not exists preferred_contact text
    check (preferred_contact in ('email', 'text', 'phone')),
  add column if not exists transportation text
    check (transportation in ('own-vehicle', 'public-transit', 'need-ride', 'flexible')),
  add column if not exists linkedin_url text,
  add column if not exists message text,
  add column if not exists resume_path text,
  add column if not exists orientation_agreed boolean,
  add column if not exists photo_consent boolean;

comment on column public.volunteer_applications.photo_consent is
  'NULL = never recorded (applications before Jan 2027). Treat NULL as no consent.';

-- Accommodation notes are confidential, so they live apart from the
-- application and are never returned by list or search queries.
create table if not exists public.volunteer_application_accommodations (
  application_id uuid primary key
    references public.volunteer_applications(id) on delete cascade,
  notes text not null,
  created_at timestamptz not null default now()
);

alter table public.volunteer_application_accommodations enable row level security;
revoke all on public.volunteer_application_accommodations from anon, authenticated;
grant all on public.volunteer_application_accommodations to service_role;

create policy "Service role only on volunteer_application_accommodations"
  on public.volunteer_application_accommodations
  for all to service_role using (true) with check (true);

-- Private bucket. No storage policies: only the server can read or write, and
-- admins open a resume through a short-lived signed link.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'volunteer-resumes', 'volunteer-resumes', false, 4194304,
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
on conflict (id) do nothing;
