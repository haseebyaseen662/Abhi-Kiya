-- Additive only. Existing seeker and guide accounts keep their current role.
-- Do not delete bookings, messages, or profiles.
-- 1. One login can hold a seeker view and a guide profile, and switch the active view.
-- 2. Chat messages can carry a paid checklist card for the booking they belong to.
-- 3. Unpaid pending bookings stay in the table. The app hides them after 2 hours.

alter table public.profiles
  add column if not exists guide_enabled boolean not null default false;

alter table public.profiles
  add column if not exists seeker_enabled boolean not null default true;

alter table public.profiles
  add column if not exists active_view text;

update public.profiles
set
  guide_enabled = (role = 'guide'),
  seeker_enabled = true,
  active_view = role
where active_view is null;

alter table public.profiles
  alter column active_view set default 'seeker';

alter table public.profiles
  alter column active_view set not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_active_view_check'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_active_view_check
      check (active_view = any (array['seeker'::text, 'guide'::text]));
  end if;
end $$;

alter table public.chat_messages
  add column if not exists kind text not null default 'text';

alter table public.chat_messages
  add column if not exists checklist_payload jsonb;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'chat_messages_kind_check'
      and conrelid = 'public.chat_messages'::regclass
  ) then
    alter table public.chat_messages
      add constraint chat_messages_kind_check
      check (kind = any (array['text'::text, 'checklist'::text]));
  end if;
end $$;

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

  insert into public.profiles (
    id, role, display_name, phone, city, center_id, guide_enabled, seeker_enabled, active_view
  )
  values (
    new.id,
    selected_role,
    coalesce(selected_name, 'Abhi Kiya member'),
    nullif(trim(new.raw_user_meta_data ->> 'phone'), ''),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'city'), ''), 'Lahore'),
    center_uuid,
    selected_role = 'guide',
    true,
    selected_role
  );
  return new;
end;
$function$;

create or replace function public.enable_guide_profile()
returns void
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if auth.uid() is null then
    raise exception 'Log in to add a guide profile';
  end if;

  update public.profiles
  set
    guide_enabled = true,
    seeker_enabled = true,
    active_view = 'guide',
    updated_at = now()
  where id = auth.uid();

  if not found then
    raise exception 'The guide profile could not be added';
  end if;
end;
$function$;

revoke all on function public.enable_guide_profile() from public;
grant execute on function public.enable_guide_profile() to authenticated;

create or replace function public.set_active_view(next_view text)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
  wants_guide boolean;
begin
  if auth.uid() is null then
    raise exception 'Log in to switch accounts';
  end if;

  if next_view not in ('seeker', 'guide') then
    raise exception 'Choose seeker or guide';
  end if;

  select guide_enabled into wants_guide
  from public.profiles
  where id = auth.uid();

  if next_view = 'guide' and not coalesce(wants_guide, false) then
    raise exception 'Add a guide profile before switching';
  end if;

  update public.profiles
  set active_view = next_view, updated_at = now()
  where id = auth.uid();
end;
$function$;

revoke all on function public.set_active_view(text) from public;
grant execute on function public.set_active_view(text) to authenticated;

create or replace function public.submit_guide_visit(service_uuid uuid, visit_time timestamp with time zone, visit_tip text, checklist text[])
returns uuid
language plpgsql
set search_path to ''
as $function$
declare created_visit uuid;
begin
  if auth.uid() is null or not exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and (p.guide_enabled or p.role = 'guide')
  ) then
    raise exception 'A Guide account is required to publish a visit';
  end if;
  if checklist is null or cardinality(checklist) < 1 or cardinality(checklist) > 30 then
    raise exception 'Add between 1 and 30 checklist items';
  end if;
  if visit_time > now() or visit_time < now() - interval '7 days' then
    raise exception 'Visit time must be within the last 7 days';
  end if;
  insert into public.guide_visits (guide_id, service_id, visited_at, tip, status)
  values (auth.uid(), service_uuid, visit_time, coalesce(visit_tip, ''), 'pending_review')
  returning id into created_visit;
  insert into public.checklist_items (visit_id, label, position)
  select created_visit, trim(item), ordinal::integer - 1
  from unnest(checklist) with ordinality as rows(item, ordinal)
  where char_length(trim(item)) between 2 and 300;
  if (select count(*) from public.checklist_items ci where ci.visit_id = created_visit) <> cardinality(checklist) then
    raise exception 'Each checklist item must be between 2 and 300 characters';
  end if;
  return created_visit;
end;
$function$;

create or replace function public.submit_guide_withdrawal(p_amount_pkr integer, p_payout_method text, p_payout_details text)
returns table(id uuid, amount_pkr integer, status text, created_at timestamp with time zone)
language plpgsql
security definer
set search_path to ''
as $function$
declare
  guide_uuid uuid := auth.uid();
  earned_amount bigint;
  refunded_amount bigint;
  reserved_amount bigint;
begin
  if guide_uuid is null then raise exception 'GUIDE_ACCOUNT_REQUIRED'; end if;
  if p_amount_pkr is null or p_amount_pkr < 40 or p_payout_method not in ('jazzcash', 'easypaisa', 'bank')
    or char_length(trim(coalesce(p_payout_details, ''))) not between 4 and 300 then
    raise exception 'INVALID_WITHDRAWAL_DETAILS';
  end if;
  perform 1 from public.profiles p
  where p.id = guide_uuid and (p.guide_enabled or p.role = 'guide')
  for update;
  if not found then raise exception 'GUIDE_ACCOUNT_REQUIRED'; end if;
  select coalesce(sum(b.guide_share_pkr), 0) into earned_amount
  from public.bookings b join public.guide_visits v on v.id = b.visit_id
  where v.guide_id = guide_uuid and b.payment_state = 'paid';
  select coalesce(sum(c.refund_pkr), 0) into refunded_amount
  from public.protection_claims c
  join public.bookings b on b.id = c.booking_id
  join public.guide_visits v on v.id = b.visit_id
  where v.guide_id = guide_uuid and b.payment_state = 'paid' and c.status in ('approved', 'paid');
  select coalesce(sum(w.amount_pkr), 0) into reserved_amount
  from public.withdrawal_requests w
  where w.guide_id = guide_uuid and w.status in ('submitted', 'under_review', 'approved', 'paid');
  if p_amount_pkr > earned_amount - refunded_amount - reserved_amount then
    raise exception 'WITHDRAWAL_BALANCE_EXCEEDED';
  end if;
  return query insert into public.withdrawal_requests as w (guide_id, amount_pkr, payout_method, payout_details, status)
  values (guide_uuid, p_amount_pkr, p_payout_method, trim(p_payout_details), 'submitted')
  returning w.id, w.amount_pkr, w.status, w.created_at;
end;
$function$;

drop policy if exists "bookings_seeker_create" on public.bookings;
create policy "bookings_seeker_create"
on public.bookings
for insert
to authenticated
with check (
  seeker_id = (select auth.uid())
  and payment_state = 'pending'
  and exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid())
      and p.seeker_enabled
      and p.active_view = 'seeker'
  )
  and exists (
    select 1 from public.guide_visits v
    where v.id = bookings.visit_id
      and v.status = 'active'
      and v.guide_id <> (select auth.uid())
  )
);

drop policy if exists "guide_visits_guide_insert" on public.guide_visits;
create policy "guide_visits_guide_insert"
on public.guide_visits
for insert
to authenticated
with check (
  guide_id = (select auth.uid())
  and status = 'pending_review'
  and exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid())
      and (p.guide_enabled or p.role = 'guide')
  )
);

drop policy if exists "chat_paid_participant_insert" on public.chat_messages;
create policy "chat_paid_participant_insert"
on public.chat_messages
for insert
to authenticated
with check (
  sender_id = (select auth.uid())
  and is_booking_participant(booking_id)
  and (
    kind = 'text'
    or (
      kind = 'checklist'
      and checklist_payload is not null
    )
  )
);
