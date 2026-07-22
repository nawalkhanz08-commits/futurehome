-- =============================================================================
-- FIX: Promote existing user to Admin
-- 
-- IMPORTANT: Do NOT use SQL to create the user or set passwords. Supabase 
-- uses Argon2 for passwords, which SQL `crypt()` does not support.
-- =============================================================================

DO $$
DECLARE
  v_user_id uuid;
  v_admin_role_id uuid;
BEGIN

  -- 1. Find the user created via the Supabase Dashboard
  SELECT id INTO v_user_id
  FROM auth.users
  WHERE email = 'admin@futurehome.com';

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'User not found! Please create admin@futurehome.com via the Supabase Authentication dashboard first.';
  END IF;

  -- 2. Force confirm email just in case "Auto Confirm" wasn't checked
  UPDATE auth.users
  SET email_confirmed_at = COALESCE(email_confirmed_at, now())
  WHERE id = v_user_id;

  -- 3. Upsert the profile to make them an admin
  INSERT INTO public.profiles (
    id,
    email,
    full_name,
    role,
    is_verified,
    created_at,
    updated_at
  ) VALUES (
    v_user_id,
    'admin@futurehome.com',
    'Super Admin',
    'admin',
    true,
    now(),
    now()
  )
  ON CONFLICT (id) DO UPDATE
    SET role        = 'admin',
        is_verified = true,
        updated_at  = now();

  -- 4. Assign the RBAC admin role
  SELECT id INTO v_admin_role_id
  FROM public.roles
  WHERE name = 'admin';

  IF v_admin_role_id IS NOT NULL THEN
    INSERT INTO public.user_roles (user_id, role_id)
    VALUES (v_user_id, v_admin_role_id)
    ON CONFLICT DO NOTHING;
  END IF;

  RAISE NOTICE '✅ User % successfully promoted to Admin!', 'admin@futurehome.com';

END $$;
