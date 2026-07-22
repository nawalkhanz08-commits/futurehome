-- =============================================================================
-- FIX: Force-confirm admin user email and reset identities
-- Run this in Supabase SQL Editor AFTER creating the user via Auth > Users panel
-- =============================================================================

DO $$
DECLARE
  v_user_id uuid;
BEGIN

  -- Get the user ID
  SELECT id INTO v_user_id
  FROM auth.users
  WHERE email = 'admin@futurehome.pk';

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'User admin@futurehome.pk not found in auth.users. Please create the user via Supabase Dashboard > Authentication > Users > Add User first.';
  END IF;

  -- Force confirm email + unlock account
  UPDATE auth.users
  SET
    email_confirmed_at    = COALESCE(email_confirmed_at, now()),
    confirmation_token    = '',
    recovery_token        = '',
    is_sso_user           = false,
    banned_until          = NULL,
    updated_at            = now()
  WHERE id = v_user_id;

  -- Ensure identity exists (required for email/password login)
  INSERT INTO auth.identities (
    id,
    user_id,
    provider_id,
    identity_data,
    provider,
    last_sign_in_at,
    created_at,
    updated_at
  )
  VALUES (
    v_user_id,
    v_user_id,
    'admin@futurehome.pk',
    jsonb_build_object(
      'sub',   v_user_id::text,
      'email', 'admin@futurehome.pk',
      'email_verified', true
    ),
    'email',
    now(),
    now(),
    now()
  )
  ON CONFLICT (provider, provider_id) DO UPDATE
    SET identity_data = jsonb_build_object(
          'sub',   v_user_id::text,
          'email', 'admin@futurehome.pk',
          'email_verified', true
        ),
        updated_at = now();

  -- Ensure profile is admin
  INSERT INTO public.profiles (id, email, full_name, role, is_verified, created_at, updated_at)
  VALUES (v_user_id, 'admin@futurehome.pk', 'Super Admin', 'admin', true, now(), now())
  ON CONFLICT (id) DO UPDATE
    SET role        = 'admin',
        is_verified = true,
        updated_at  = now();

  -- Assign RBAC admin role
  INSERT INTO public.user_roles (user_id, role_id)
  SELECT v_user_id, r.id FROM public.roles r WHERE r.name = 'admin'
  ON CONFLICT DO NOTHING;

  RAISE NOTICE '✅ Admin user fixed! ID: % — try signing in now.', v_user_id;

END $$;
