-- =============================================================================
-- CRM Schema
-- Adds quotations table, admin policies for orders, and enables realtime.
-- =============================================================================

-- 1. Create Quotations Table
CREATE TABLE public.quotations (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id),
  full_name text NOT NULL,
  email text NOT NULL,
  phone text,
  requirements text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'approved', 'rejected')),
  estimated_price numeric,
  admin_notes text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for quotations
ALTER TABLE public.quotations ENABLE ROW LEVEL SECURITY;

-- 2. Quotation Policies
-- Users can insert their own quotations
CREATE POLICY "Users can create quotations" ON public.quotations
  FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

-- Users can view their own quotations
CREATE POLICY "Users can view their own quotations" ON public.quotations
  FOR SELECT USING (auth.uid() = user_id);

-- Admins can do everything on quotations
CREATE POLICY "Admins can do everything on quotations" ON public.quotations
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 3. Add Admin Policies to Orders and Order Items (from checkout_schema)
CREATE POLICY "Admins can do everything on orders" ON public.orders
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can do everything on order items" ON public.order_items
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 4. Enable Supabase Realtime
-- This requires adding tables to the predefined 'supabase_realtime' publication
BEGIN;
  -- Remove them first if they exist to prevent errors, then add them
  ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS public.orders;
  ALTER PUBLICATION supabase_realtime DROP TABLE IF EXISTS public.quotations;
  
  ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;
  ALTER PUBLICATION supabase_realtime ADD TABLE public.quotations;
COMMIT;
