-- Local-dev-only seed: one demo learner so the dashboard has a real account to query
-- against before Stage 9 wires up sign-in. Zero progress is intentional — day 1 of the
-- program has genuinely nothing completed yet, so the UI's empty states are the real ones.

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  last_sign_in_at, raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token
) values (
  '00000000-0000-0000-0000-000000000000',
  'a0000000-0000-0000-0000-000000000001',
  'authenticated',
  'authenticated',
  'demo@devjourney365.local',
  crypt('devjourney365', gen_salt('bf')),
  now(),
  now(),
  '{"provider":"email","providers":["email"]}',
  '{}',
  now(), now(), '', '', '', ''
);

insert into auth.identities (
  id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at
) values (
  gen_random_uuid(),
  'a0000000-0000-0000-0000-000000000001',
  'a0000000-0000-0000-0000-000000000001',
  format('{"sub":"%s","email":"%s"}', 'a0000000-0000-0000-0000-000000000001', 'demo@devjourney365.local')::jsonb,
  'email',
  now(), now(), now()
);

insert into public.profiles (id, display_name, start_date, daily_target_minutes, weekly_target_minutes, timezone)
values (
  'a0000000-0000-0000-0000-000000000001',
  'Learner',
  '2026-11-04',
  180,
  1260,
  'Asia/Colombo'
);
