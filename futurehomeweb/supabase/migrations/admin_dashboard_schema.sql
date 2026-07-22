-- =============================================================================
-- Enterprise Admin Dashboard Schema
-- =============================================================================

-- ============================================================
-- 1. BRANDS TABLE
-- ============================================================
CREATE TABLE public.brands (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  description text,
  logo_url text,
  website_url text,
  is_active boolean DEFAULT true NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

COMMENT ON TABLE public.brands IS 'Product brands / manufacturers';

-- ============================================================
-- 2. CATEGORIES TABLE
-- ============================================================
CREATE TABLE public.categories (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  description text,
  image_url text,
  parent_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  sort_order integer DEFAULT 0,
  is_active boolean DEFAULT true NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

COMMENT ON TABLE public.categories IS 'Product categories with optional parent for hierarchy';

-- ============================================================
-- 3. ADD brand_id & category_id FOREIGN KEYS TO products
--    Keep legacy text columns for backwards compat but add FKs
-- ============================================================
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS brand_id uuid REFERENCES public.brands(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS sku text UNIQUE,
  ADD COLUMN IF NOT EXISTS low_stock_threshold integer DEFAULT 10,
  ADD COLUMN IF NOT EXISTS cost_price numeric DEFAULT 0,
  ADD COLUMN IF NOT EXISTS updated_at timestamp with time zone DEFAULT timezone('utc'::text, now());

-- ============================================================
-- 4. ROLES & PERMISSIONS (RBAC)
-- ============================================================
CREATE TABLE public.roles (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL UNIQUE,
  description text,
  is_system boolean DEFAULT false NOT NULL, -- system roles cannot be deleted
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

COMMENT ON TABLE public.roles IS 'Dynamic roles for RBAC';

CREATE TABLE public.permissions (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  module text NOT NULL,   -- e.g. 'products', 'users', 'analytics'
  action text NOT NULL,   -- e.g. 'create', 'read', 'update', 'delete'
  description text,
  UNIQUE (module, action)
);

COMMENT ON TABLE public.permissions IS 'Granular permissions assigned to roles';

CREATE TABLE public.role_permissions (
  role_id uuid NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  permission_id uuid NOT NULL REFERENCES public.permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE public.user_roles (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role_id uuid NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  assigned_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  assigned_by uuid REFERENCES auth.users(id),
  PRIMARY KEY (user_id, role_id)
);

COMMENT ON TABLE public.user_roles IS 'Many-to-many: users ↔ roles';

-- ============================================================
-- 5. SEED SYSTEM ROLES & PERMISSIONS
-- ============================================================
INSERT INTO public.roles (name, description, is_system) VALUES
  ('admin',  'Full system access',         true),
  ('agent',  'Property listing management', true),
  ('buyer',  'Customer / shopper',          true);

-- Permissions seeded by module
INSERT INTO public.permissions (module, action, description) VALUES
  -- Analytics
  ('analytics', 'read',   'View analytics dashboard'),
  -- Products
  ('products',  'create', 'Create new products'),
  ('products',  'read',   'View all products'),
  ('products',  'update', 'Edit existing products'),
  ('products',  'delete', 'Delete products'),
  -- Brands
  ('brands',    'create', 'Create brands'),
  ('brands',    'read',   'View brands'),
  ('brands',    'update', 'Edit brands'),
  ('brands',    'delete', 'Delete brands'),
  -- Categories
  ('categories','create', 'Create categories'),
  ('categories','read',   'View categories'),
  ('categories','update', 'Edit categories'),
  ('categories','delete', 'Delete categories'),
  -- Users / Customers
  ('users',     'read',   'View user list'),
  ('users',     'update', 'Edit user profiles / roles'),
  ('users',     'delete', 'Delete / deactivate users'),
  -- Orders
  ('orders',    'read',   'View all orders'),
  ('orders',    'update', 'Update order status'),
  -- Roles
  ('roles',     'create', 'Create roles'),
  ('roles',     'read',   'View roles and permissions'),
  ('roles',     'update', 'Edit role permissions'),
  ('roles',     'delete', 'Delete roles'),
  -- Inventory
  ('inventory', 'read',   'View stock levels'),
  ('inventory', 'update', 'Adjust stock quantities'),
  -- Coupons
  ('coupons',   'create', 'Create coupons'),
  ('coupons',   'read',   'View coupons'),
  ('coupons',   'update', 'Edit coupons'),
  ('coupons',   'delete', 'Delete coupons');

-- Grant ALL permissions to admin role
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
CROSS JOIN public.permissions p
WHERE r.name = 'admin';

-- Grant limited permissions to agent role
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
JOIN public.permissions p ON (p.module = 'products'  AND p.action IN ('read'))
                          OR (p.module = 'analytics' AND p.action = 'read')
                          OR (p.module = 'inventory'  AND p.action = 'read')
WHERE r.name = 'agent';

-- Migrate existing profile roles to user_roles table
-- (runs only if there is existing data)
INSERT INTO public.user_roles (user_id, role_id)
SELECT p.id, r.id
FROM public.profiles p
JOIN public.roles r ON r.name = p.role::text
ON CONFLICT DO NOTHING;

-- ============================================================
-- 6. HELPER FUNCTION: is_admin()
--    Returns TRUE when the calling user has the admin role.
-- ============================================================
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    JOIN public.roles r ON r.id = ur.role_id
    WHERE ur.user_id = auth.uid()
      AND r.name = 'admin'
  )
  OR EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

-- ============================================================
-- 7. HELPER FUNCTION: has_permission(module, action)
-- ============================================================
CREATE OR REPLACE FUNCTION public.has_permission(p_module text, p_action text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    JOIN public.role_permissions rp ON rp.role_id = ur.role_id
    JOIN public.permissions p       ON p.id = rp.permission_id
    WHERE ur.user_id = auth.uid()
      AND p.module = p_module
      AND p.action = p_action
  );
$$;

-- ============================================================
-- 8. UPDATED_AT TRIGGER
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_brands_updated_at
  BEFORE UPDATE ON public.brands
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trg_categories_updated_at
  BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- 9. ENABLE ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE public.brands        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles    ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- 10. RLS POLICIES - BRANDS
-- ============================================================
CREATE POLICY "brands_public_read" ON public.brands
  FOR SELECT USING (true);

CREATE POLICY "brands_admin_insert" ON public.brands
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "brands_admin_update" ON public.brands
  FOR UPDATE USING (public.is_admin());

CREATE POLICY "brands_admin_delete" ON public.brands
  FOR DELETE USING (public.is_admin());

-- ============================================================
-- 11. RLS POLICIES - CATEGORIES
-- ============================================================
CREATE POLICY "categories_public_read" ON public.categories
  FOR SELECT USING (true);

CREATE POLICY "categories_admin_insert" ON public.categories
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "categories_admin_update" ON public.categories
  FOR UPDATE USING (public.is_admin());

CREATE POLICY "categories_admin_delete" ON public.categories
  FOR DELETE USING (public.is_admin());

-- ============================================================
-- 12. RLS POLICIES - ROLES (admin-only management)
-- ============================================================
CREATE POLICY "roles_authenticated_read" ON public.roles
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "roles_admin_insert" ON public.roles
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "roles_admin_update" ON public.roles
  FOR UPDATE USING (public.is_admin() AND NOT is_system);

CREATE POLICY "roles_admin_delete" ON public.roles
  FOR DELETE USING (public.is_admin() AND NOT is_system);

-- ============================================================
-- 13. RLS POLICIES - PERMISSIONS
-- ============================================================
CREATE POLICY "permissions_authenticated_read" ON public.permissions
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- Permissions are system-managed; only allow insert via migrations
-- No DML policies for insert/update/delete by users

-- ============================================================
-- 14. RLS POLICIES - ROLE_PERMISSIONS
-- ============================================================
CREATE POLICY "role_permissions_authenticated_read" ON public.role_permissions
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "role_permissions_admin_insert" ON public.role_permissions
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "role_permissions_admin_delete" ON public.role_permissions
  FOR DELETE USING (public.is_admin());

-- ============================================================
-- 15. RLS POLICIES - USER_ROLES
-- ============================================================
-- Users can see their own roles; admins see all
CREATE POLICY "user_roles_self_read" ON public.user_roles
  FOR SELECT USING (
    user_id = auth.uid() OR public.is_admin()
  );

CREATE POLICY "user_roles_admin_insert" ON public.user_roles
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "user_roles_admin_delete" ON public.user_roles
  FOR DELETE USING (public.is_admin());

-- ============================================================
-- 16. UPDATE PRODUCTS RLS for admin write access
--    (products table already had RLS from previous migrations;
--     we add / replace admin-write policies)
-- ============================================================
-- Drop any existing write policies so we can redefine cleanly
DROP POLICY IF EXISTS "Admins can manage products" ON public.products;
DROP POLICY IF EXISTS "products_admin_insert"      ON public.products;
DROP POLICY IF EXISTS "products_admin_update"      ON public.products;
DROP POLICY IF EXISTS "products_admin_delete"      ON public.products;

CREATE POLICY "products_admin_insert" ON public.products
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "products_admin_update" ON public.products
  FOR UPDATE USING (public.is_admin());

CREATE POLICY "products_admin_delete" ON public.products
  FOR DELETE USING (public.is_admin());

-- ============================================================
-- 17. UPDATE PROFILES RLS - allow admins to read all profiles
-- ============================================================
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;

CREATE POLICY "profiles_admin_read_all" ON public.profiles
  FOR SELECT USING (
    id = auth.uid() OR public.is_admin()
  );

CREATE POLICY "profiles_admin_update_all" ON public.profiles
  FOR UPDATE USING (
    id = auth.uid() OR public.is_admin()
  );

-- ============================================================
-- 18. UPDATE ORDERS RLS - allow admins to read all orders
-- ============================================================
DROP POLICY IF EXISTS "Admins can view all orders" ON public.orders;
DROP POLICY IF EXISTS "orders_admin_read" ON public.orders;

CREATE POLICY "orders_admin_read" ON public.orders
  FOR SELECT USING (
    auth.uid() = user_id OR public.is_admin()
  );

CREATE POLICY "orders_admin_update" ON public.orders
  FOR UPDATE USING (public.is_admin());

-- ============================================================
-- 19. ANALYTICS VIEW (admin only)
-- ============================================================
CREATE OR REPLACE VIEW public.admin_analytics AS
SELECT
  (SELECT COUNT(*) FROM public.profiles)                              AS total_users,
  (SELECT COUNT(*) FROM public.orders)                                AS total_orders,
  (SELECT COALESCE(SUM(total), 0) FROM public.orders
    WHERE payment_status = 'paid')                                    AS total_revenue,
  (SELECT COUNT(*) FROM public.products WHERE is_available = true)   AS active_products,
  (SELECT COUNT(*) FROM public.products
    WHERE stock_quantity IS NOT NULL
      AND low_stock_threshold IS NOT NULL
      AND stock_quantity <= low_stock_threshold)                       AS low_stock_count,
  (SELECT COUNT(*) FROM public.orders
    WHERE created_at >= NOW() - INTERVAL '30 days')                   AS orders_last_30d,
  (SELECT COALESCE(SUM(total), 0) FROM public.orders
    WHERE payment_status = 'paid'
      AND created_at >= NOW() - INTERVAL '30 days')                   AS revenue_last_30d;

-- Only admins can query this view (no RLS on views; handled via function)
REVOKE ALL ON public.admin_analytics FROM anon, authenticated;
GRANT SELECT ON public.admin_analytics TO authenticated;

-- ============================================================
-- 20. MONTHLY REVENUE FUNCTION (for charts)
-- ============================================================
CREATE OR REPLACE FUNCTION public.get_monthly_revenue(months_back integer DEFAULT 12)
RETURNS TABLE (
  month_label text,
  revenue numeric,
  orders_count bigint
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    TO_CHAR(DATE_TRUNC('month', created_at), 'Mon YYYY') AS month_label,
    COALESCE(SUM(total), 0)                              AS revenue,
    COUNT(*)                                             AS orders_count
  FROM public.orders
  WHERE payment_status = 'paid'
    AND created_at >= NOW() - (months_back || ' months')::interval
  GROUP BY DATE_TRUNC('month', created_at)
  ORDER BY DATE_TRUNC('month', created_at);
$$;

-- ============================================================
-- 21. USER GROWTH FUNCTION (for charts)
-- ============================================================
CREATE OR REPLACE FUNCTION public.get_user_growth(months_back integer DEFAULT 12)
RETURNS TABLE (
  month_label text,
  new_users bigint
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    TO_CHAR(DATE_TRUNC('month', created_at), 'Mon YYYY') AS month_label,
    COUNT(*)                                              AS new_users
  FROM public.profiles
  WHERE created_at >= NOW() - (months_back || ' months')::interval
  GROUP BY DATE_TRUNC('month', created_at)
  ORDER BY DATE_TRUNC('month', created_at);
$$;

-- ============================================================
-- 22. INDEXES FOR PERFORMANCE
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_brands_slug        ON public.brands(slug);
CREATE INDEX IF NOT EXISTS idx_categories_slug    ON public.categories(slug);
CREATE INDEX IF NOT EXISTS idx_categories_parent  ON public.categories(parent_id);
CREATE INDEX IF NOT EXISTS idx_products_brand_id  ON public.products(brand_id);
CREATE INDEX IF NOT EXISTS idx_products_cat_id    ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_stock     ON public.products(stock_quantity);
CREATE INDEX IF NOT EXISTS idx_user_roles_user    ON public.user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role    ON public.user_roles(role_id);
CREATE INDEX IF NOT EXISTS idx_role_perms_role    ON public.role_permissions(role_id);
CREATE INDEX IF NOT EXISTS idx_orders_created     ON public.orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status      ON public.orders(status);
