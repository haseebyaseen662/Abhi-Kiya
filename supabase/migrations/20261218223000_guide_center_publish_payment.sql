-- Additive only. Does not drop or recreate existing tables.
-- 1. profiles.center_id stores the service center a guide chose.
-- 2. guide_visits.evidence_note and evidence_path store what the guide uploaded.
-- 3. publish_guide_visit lets that guide make a pending visit visible.
-- 4. confirm_booking_payment marks a verified Rs 50 checkout as paid. Only the server role can call it.
-- 5. A private visit-evidence bucket for the guide's own files.

alter table public.profiles
  add column if not exists center_id uuid references public.service_centers (id);

alter table public.guide_visits
  add column if not exists evidence_note text not null default '';

alter table public.guide_visits
  add column if not exists evidence_path text;

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
declare
  selected_role text := coalesce(new.raw_user_meta_data ->> 'role', 'seeker');
  selected_name text := nullif(trim(new.raw_user_meta_data ->> 'display_name'), '');
  center_text text := nullif(trim(new.raw_user_meta_data ->> 'center_id'), '');
  center_uuid uuid;
begin
  if selected_role not in ('seeker', 'guide') then
    selected_role := 'seeker';
  end if;

  if selected_role = 'guide' and center_text is not null then
    begin
      center_uuid := center_text::uuid;
    exception
      when invalid_text_representation then
        center_uuid := null;
    end;
    if center_uuid is not null and not exists (
      select 1 from public.service_centers where id = center_uuid
    ) then
      center_uuid := null;
    end if;
  end if;

  insert into public.profiles (id, role, display_name, phone, city, center_id)
  values (
    new.id,
    selected_role,
    coalesce(selected_name, 'Abhi Kiya member'),
    nullif(trim(new.raw_user_meta_data ->> 'phone'), ''),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'city'), ''), 'Lahore'),
    center_uuid
  );
  return new;
end;
$function$;

create or replace function public.publish_guide_visit(visit_uuid uuid)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if auth.uid() is null then
    raise exception 'A Guide account is required to publish a visit';
  end if;

  if not exists (
    select 1
    from public.checklist_items ci
    join public.guide_visits v on v.id = ci.visit_id
    where v.id = visit_uuid
      and v.guide_id = auth.uid()
      and v.status = 'pending_review'
  ) then
    raise exception 'Add a checklist before publishing';
  end if;

  update public.guide_visits
  set status = 'active', updated_at = now()
  where id = visit_uuid
    and guide_id = auth.uid()
    and status = 'pending_review';

  if not found then
    raise exception 'This visit cannot be published';
  end if;
end;
$function$;

revoke all on function public.publish_guide_visit(uuid) from public;
grant execute on function public.publish_guide_visit(uuid) to authenticated;

create or replace function public.confirm_booking_payment(tracker text)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if tracker is null or length(trim(tracker)) < 4 then
    return;
  end if;

  update public.bookings
  set payment_state = 'paid',
      paid_at = coalesce(paid_at, now()),
      updated_at = now()
  where payment_tracker = trim(tracker)
    and payment_state = 'pending';
end;
$function$;

revoke all on function public.confirm_booking_payment(text) from public;
revoke all on function public.confirm_booking_payment(text) from anon;
revoke all on function public.confirm_booking_payment(text) from authenticated;
grant execute on function public.confirm_booking_payment(text) to service_role;

insert into storage.buckets (id, name, public)
values ('visit-evidence', 'visit-evidence', false)
on conflict (id) do nothing;

drop policy if exists "visit_evidence_guide_insert" on storage.objects;
drop policy if exists "visit_evidence_guide_select" on storage.objects;
drop policy if exists "visit_evidence_guide_update" on storage.objects;

create policy "visit_evidence_guide_insert"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'visit-evidence'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "visit_evidence_guide_select"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'visit-evidence'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "visit_evidence_guide_update"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'visit-evidence'
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'visit-evidence'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);
