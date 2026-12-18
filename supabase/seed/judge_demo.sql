-- Fictional judge accounts. Already applied to the existing project.
-- Real registration still requires an email confirmation. These two accounts were
-- inserted already confirmed, so no confirmation email is sent.
--
-- Seeker: judge.seeker@abhikiya.pk / SeekerWalk50 / Hira Malik
-- Guide:  judge.guide@abhikiya.pk / GuideWalk50 / Ayesha Khan / NADRA Shimla Pahari

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change,
  email_change_token_current, phone_change, phone_change_token, reauthentication_token,
  is_sso_user, is_anonymous
)
select
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  seed.email,
  extensions.crypt(seed.password, extensions.gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  seed.meta,
  now(),
  now(),
  '', '', '', '', '', '', '', '',
  false,
  false
from (
  values
    (
      'judge.seeker@abhikiya.pk',
      'SeekerWalk50',
      jsonb_build_object(
        'role', 'seeker',
        'display_name', 'Hira Malik',
        'phone', '03001115050',
        'city', 'Lahore',
        'email', 'judge.seeker@abhikiya.pk',
        'email_verified', true
      )
    ),
    (
      'judge.guide@abhikiya.pk',
      'GuideWalk50',
      jsonb_build_object(
        'role', 'guide',
        'display_name', 'Ayesha Khan',
        'phone', '03001115040',
        'city', 'Lahore',
        'email', 'judge.guide@abhikiya.pk',
        'email_verified', true,
        'center_id', (select id::text from public.service_centers where office = 'NADRA' and branch = 'Shimla Pahari' limit 1)
      )
    )
) as seed(email, password, meta)
where not exists (select 1 from auth.users u where u.email = seed.email);

insert into auth.identities (user_id, provider, provider_id, identity_data, created_at, updated_at)
select u.id, 'email', u.id::text, u.raw_user_meta_data || jsonb_build_object('sub', u.id::text), now(), now()
from auth.users u
where u.email in ('judge.seeker@abhikiya.pk', 'judge.guide@abhikiya.pk')
  and not exists (
    select 1 from auth.identities i where i.user_id = u.id and i.provider = 'email'
  );
