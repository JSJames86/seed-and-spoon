-- New channels used to add every account. Now only the creator is added;
-- everyone else must be added on purpose.
create or replace function public.auto_add_members_to_new_channel()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  creator uuid := coalesce(new.created_by, auth.uid());
begin
  if creator is not null then
    insert into public.channel_members (channel_id, user_id)
    values (new.id, creator)
    on conflict (channel_id, user_id) do nothing;
  end if;
  return new;
end;
$$;
