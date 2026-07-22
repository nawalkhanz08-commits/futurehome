-- =============================================================================
-- UTILITY: Hard Delete Admin User
-- 
-- This script completely wipes out the `admin@futurehome.pk` user
-- from auth.users and all related tables (profiles, user_roles)
-- so you can recreate it cleanly via the Supabase Dashboard.
-- =============================================================================

DO $$
DECLARE
  v_user_id uuid;
BEGIN

  -- 1. Find the user
  SELECT id INTO v_user_id
  FROM auth.users
  WHERE email = 'admin@futurehome.pk';

  IF v_user_id IS NULL THEN
    RAISE NOTICE 'User admin@futurehome.pk does not exist. You are ready to create them!';
    RETURN;
  END IF;

  -- 2. Delete from related public tables to avoid Foreign Key constraint errors
  DELETE FROM public.user_roles WHERE user_id = v_user_id OR assigned_by = v_user_id;
  DELETE FROM public.profiles WHERE id = v_user_id;
  DELETE FROM public.orders WHERE user_id = v_user_id;
  
  -- 3. Delete the user
  -- (Supabase automatically cascades this to auth.identities, auth.sessions, etc.)
  DELETE FROM auth.users WHERE id = v_user_id;

  RAISE NOTICE '✅ Successfully deleted the corrupted admin user!';

END $$;
